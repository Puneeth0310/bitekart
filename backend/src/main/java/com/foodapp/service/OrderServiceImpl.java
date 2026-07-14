package com.foodapp.service;

import com.foodapp.dto.OrderDto;
import com.foodapp.dto.OrderItemDto;
import com.foodapp.dto.OrderRequest;
import com.foodapp.entity.MenuItem;
import com.foodapp.entity.Order;
import com.foodapp.entity.OrderItem;
import com.foodapp.entity.Restaurant;
import com.foodapp.entity.User;
import com.foodapp.entity.OrderStatus;
import com.foodapp.exception.BadRequestException;
import com.foodapp.exception.ResourceNotFoundException;
import com.foodapp.repository.MenuItemRepository;
import com.foodapp.repository.OrderRepository;
import com.foodapp.repository.RestaurantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.foodapp.security.OrderWebSocketHandler;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final RestaurantRepository restaurantRepository;
    private final MenuItemRepository menuItemRepository;
    private final OrderWebSocketHandler webSocketHandler;

    @Autowired
    public OrderServiceImpl(OrderRepository orderRepository,
                            RestaurantRepository restaurantRepository,
                            MenuItemRepository menuItemRepository,
                            OrderWebSocketHandler webSocketHandler) {
        this.orderRepository = orderRepository;
        this.restaurantRepository = restaurantRepository;
        this.menuItemRepository = menuItemRepository;
        this.webSocketHandler = webSocketHandler;
    }

    @Override
    @Transactional
    public OrderDto placeOrder(OrderRequest orderRequest, User customer) {
        Restaurant restaurant = restaurantRepository.findById(orderRequest.getRestaurantId())
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found with id: " + orderRequest.getRestaurantId()));

        Order order = Order.builder()
                .customer(customer)
                .restaurant(restaurant)
                .deliveryAddress(orderRequest.getDeliveryAddress())
                .status(OrderStatus.PLACED)
                .build();

        double total = 0.0;

        for (var itemReq : orderRequest.getItems()) {
            MenuItem menuItem = menuItemRepository.findById(itemReq.getMenuItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("Menu item not found with id: " + itemReq.getMenuItemId()));

            if (!menuItem.getRestaurant().getId().equals(restaurant.getId())) {
                throw new BadRequestException("Menu item " + menuItem.getName() + " does not belong to restaurant " + restaurant.getName());
            }

            if (!menuItem.isAvailable()) {
                throw new BadRequestException("Menu item " + menuItem.getName() + " is currently unavailable");
            }

            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .menuItem(menuItem)
                    .quantity(itemReq.getQuantity())
                    .price(menuItem.getPrice())
                    .build();

            order.addOrderItem(orderItem);
            total += menuItem.getPrice() * itemReq.getQuantity();
        }

        order.setTotalPrice(total);
        Order savedOrder = orderRepository.save(order);
        notifyUpdate("ORDER_PLACED", savedOrder);
        return convertToDto(savedOrder);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderDto> getCustomerOrders(Long customerId) {
        List<Order> orders = orderRepository.findByCustomerIdOrderByCreatedAtDesc(customerId);
        return orders.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public OrderDto getOrderById(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));
        return convertToDto(order);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderDto> getRestaurantOrders(Long restaurantId) {
        return orderRepository.findByRestaurantIdOrderByCreatedAtDesc(restaurantId).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderDto> getDeliveryPartnerOrders(Long deliveryPartnerId) {
        return orderRepository.findByDeliveryPartnerIdOrderByCreatedAtDesc(deliveryPartnerId).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderDto> getAvailableOrdersForDelivery() {
        return orderRepository.findAll().stream()
                .filter(order -> (order.getStatus() == OrderStatus.CONFIRMED 
                        || order.getStatus() == OrderStatus.PREPARING 
                        || order.getStatus() == OrderStatus.OUT_FOR_DELIVERY)
                        && order.getDeliveryPartner() == null)
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public OrderDto updateOrderStatus(Long orderId, OrderStatus status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));
        order.setStatus(status);
        Order savedOrder = orderRepository.save(order);
        notifyUpdate("ORDER_STATUS_UPDATED", savedOrder);
        return convertToDto(savedOrder);
    }

    @Override
    @Transactional
    public OrderDto assignDeliveryPartner(Long orderId, User deliveryPartner) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));
        order.setDeliveryPartner(deliveryPartner);
        // Automatically move to CONFIRMED when a driver accepts, to keep logic clean, or leave it. We'll leave it as is.
        Order savedOrder = orderRepository.save(order);
        notifyUpdate("DELIVERY_ASSIGNED", savedOrder);
        return convertToDto(savedOrder);
    }

    private void notifyUpdate(String type, Order order) {
        if (webSocketHandler != null) {
            Long deliveryPartnerId = order.getDeliveryPartner() != null ? order.getDeliveryPartner().getId() : null;
            String json = String.format("{\"type\":\"%s\",\"orderId\":%d,\"status\":\"%s\",\"restaurantId\":%d,\"customerId\":%d,\"deliveryPartnerId\":%s}",
                    type, order.getId(), order.getStatus().name(), order.getRestaurant().getId(), order.getCustomer().getId(),
                    deliveryPartnerId == null ? "null" : deliveryPartnerId.toString());
            webSocketHandler.broadcast(json);
        }
    }

    private OrderDto convertToDto(Order order) {
        if (order == null) return null;

        List<OrderItemDto> items = order.getOrderItems().stream()
                .map(item -> OrderItemDto.builder()
                        .id(item.getId())
                        .menuItemId(item.getMenuItem().getId())
                        .menuItemName(item.getMenuItem().getName())
                        .quantity(item.getQuantity())
                        .price(item.getPrice())
                        .build())
                .collect(Collectors.toList());

        return OrderDto.builder()
                .id(order.getId())
                .customerId(order.getCustomer().getId())
                .customerName(order.getCustomer().getFirstName() + " " + order.getCustomer().getLastName())
                .restaurantId(order.getRestaurant().getId())
                .restaurantName(order.getRestaurant().getName())
                .deliveryAddress(order.getDeliveryAddress())
                .totalPrice(order.getTotalPrice())
                .status(order.getStatus().name())
                .orderItems(items)
                .createdAt(order.getCreatedAt())
                .updatedAt(order.getUpdatedAt())
                .build();
    }
}
