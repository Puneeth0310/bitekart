package com.foodapp.controller;

import com.foodapp.dto.RestaurantDto;
import com.foodapp.dto.UserDto;
import com.foodapp.entity.Order;
import com.foodapp.entity.OrderStatus;
import com.foodapp.repository.OrderRepository;
import com.foodapp.repository.UserRepository;
import com.foodapp.service.AuthService;
import com.foodapp.service.RestaurantService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepository;
    private final AuthService authService;
    private final RestaurantService restaurantService;
    private final OrderRepository orderRepository;

    @Autowired
    public AdminController(UserRepository userRepository,
                           AuthService authService,
                           RestaurantService restaurantService,
                           OrderRepository orderRepository) {
        this.userRepository = userRepository;
        this.authService = authService;
        this.restaurantService = restaurantService;
        this.orderRepository = orderRepository;
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> getAllUsers() {
        List<UserDto> users = userRepository.findAll().stream()
                .map(authService::convertToDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @GetMapping("/restaurants")
    public ResponseEntity<List<RestaurantDto>> getAllRestaurants() {
        return ResponseEntity.ok(restaurantService.getAllRestaurants());
    }

    @PatchMapping("/restaurants/{id}/status")
    public ResponseEntity<RestaurantDto> toggleRestaurantStatus(@PathVariable Long id, @RequestParam boolean active) {
        return ResponseEntity.ok(restaurantService.updateRestaurantStatus(id, active));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getSystemStats() {
        long totalUsers = userRepository.count();
        long totalRestaurants = restaurantService.getAllRestaurants().size();
        
        List<Order> allOrders = orderRepository.findAll();
        long totalOrders = allOrders.size();
        long completedOrders = allOrders.stream()
                .filter(o -> o.getStatus() == OrderStatus.DELIVERED)
                .count();
        
        double totalSales = allOrders.stream()
                .filter(o -> o.getStatus() != OrderStatus.CANCELLED)
                .mapToDouble(Order::getTotalPrice)
                .sum();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", totalUsers);
        stats.put("totalRestaurants", totalRestaurants);
        stats.put("totalOrders", totalOrders);
        stats.put("completedOrders", completedOrders);
        stats.put("totalSales", totalSales);

        return ResponseEntity.ok(stats);
    }
}
