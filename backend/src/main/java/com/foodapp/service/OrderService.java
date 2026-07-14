package com.foodapp.service;

import com.foodapp.dto.OrderDto;
import com.foodapp.dto.OrderRequest;
import com.foodapp.entity.User;
import com.foodapp.entity.OrderStatus;

import java.util.List;

public interface OrderService {
    OrderDto placeOrder(OrderRequest orderRequest, User customer);
    List<OrderDto> getCustomerOrders(Long customerId);
    OrderDto getOrderById(Long orderId);
    List<OrderDto> getRestaurantOrders(Long restaurantId);
    List<OrderDto> getDeliveryPartnerOrders(Long deliveryPartnerId);
    List<OrderDto> getAvailableOrdersForDelivery();
    OrderDto updateOrderStatus(Long orderId, OrderStatus status);
    OrderDto assignDeliveryPartner(Long orderId, User deliveryPartner);
}
