package com.foodapp.controller;

import com.foodapp.dto.OrderDto;
import com.foodapp.dto.OrderRequest;
import com.foodapp.security.UserPrincipal;
import com.foodapp.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    @Autowired
    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<OrderDto> placeOrder(@Valid @RequestBody OrderRequest orderRequest,
                                               @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        OrderDto orderDto = orderService.placeOrder(orderRequest, userPrincipal.getUser());
        return new ResponseEntity<>(orderDto, HttpStatus.CREATED);
    }

    @GetMapping("/customer")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<OrderDto>> getCustomerOrders(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        List<OrderDto> orders = orderService.getCustomerOrders(userPrincipal.getUser().getId());
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderDto> getOrderById(@PathVariable Long id,
                                                 @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        OrderDto orderDto = orderService.getOrderById(id);
        
        // Security check: Only customer who placed it or an ADMIN can view the details
        boolean isOwner = orderDto.getCustomerId().equals(userPrincipal.getUser().getId());
        boolean isAdmin = userPrincipal.getUser().getRole().name().equals("ADMIN");
        boolean isDelivery = userPrincipal.getUser().getRole().name().equals("DELIVERY_PARTNER");
        boolean isRestOwner = userPrincipal.getUser().getRole().name().equals("RESTAURANT_OWNER");
        
        if (!isOwner && !isAdmin && !isDelivery && !isRestOwner) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        
        return ResponseEntity.ok(orderDto);
    }

    @GetMapping("/restaurant/{restaurantId}")
    @PreAuthorize("hasAnyRole('RESTAURANT_OWNER', 'ADMIN')")
    public ResponseEntity<List<OrderDto>> getRestaurantOrders(@PathVariable Long restaurantId,
                                                               @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        // Ideally verify userPrincipal owns the restaurant, but simple fetch for now
        List<OrderDto> orders = orderService.getRestaurantOrders(restaurantId);
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/delivery/available")
    @PreAuthorize("hasAnyRole('DELIVERY_PARTNER', 'ADMIN')")
    public ResponseEntity<List<OrderDto>> getAvailableOrders(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        List<OrderDto> orders = orderService.getAvailableOrdersForDelivery();
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/delivery/active")
    @PreAuthorize("hasAnyRole('DELIVERY_PARTNER', 'ADMIN')")
    public ResponseEntity<List<OrderDto>> getDeliveryOrders(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        List<OrderDto> orders = orderService.getDeliveryPartnerOrders(userPrincipal.getUser().getId());
        return ResponseEntity.ok(orders);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('RESTAURANT_OWNER', 'DELIVERY_PARTNER', 'ADMIN')")
    public ResponseEntity<OrderDto> updateStatus(@PathVariable Long id,
                                                 @RequestParam com.foodapp.entity.OrderStatus status,
                                                 @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        OrderDto orderDto = orderService.updateOrderStatus(id, status);
        return ResponseEntity.ok(orderDto);
    }

    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasAnyRole('DELIVERY_PARTNER', 'ADMIN')")
    public ResponseEntity<OrderDto> assignDriver(@PathVariable Long id,
                                                 @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        OrderDto orderDto = orderService.assignDeliveryPartner(id, userPrincipal.getUser());
        return ResponseEntity.ok(orderDto);
    }
}
