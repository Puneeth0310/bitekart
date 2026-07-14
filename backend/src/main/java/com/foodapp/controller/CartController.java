package com.foodapp.controller;

import com.foodapp.entity.CartItem;
import com.foodapp.security.UserPrincipal;
import com.foodapp.service.CartItemService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@PreAuthorize("hasRole('CUSTOMER')")
public class CartController {

    private final CartItemService cartItemService;

    @Autowired
    public CartController(CartItemService cartItemService) {
        this.cartItemService = cartItemService;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getCart(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(401).build();
        }
        List<CartItem> cartItems = cartItemService.getCartForUser(userPrincipal.getUser().getId());
        return ResponseEntity.ok(buildCartResponse(cartItems));
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> addToCart(@RequestParam Long menuItemId,
                                                         @RequestParam int quantity,
                                                         @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(401).build();
        }
        cartItemService.addToCart(userPrincipal.getUser().getId(), menuItemId, quantity);
        List<CartItem> cartItems = cartItemService.getCartForUser(userPrincipal.getUser().getId());
        return ResponseEntity.ok(buildCartResponse(cartItems));
    }

    @PatchMapping("/items/{cartItemId}")
    public ResponseEntity<Map<String, Object>> updateQuantity(@PathVariable Long cartItemId,
                                                              @RequestParam int quantity,
                                                              @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(401).build();
        }
        cartItemService.updateQuantity(userPrincipal.getUser().getId(), cartItemId, quantity);
        List<CartItem> cartItems = cartItemService.getCartForUser(userPrincipal.getUser().getId());
        return ResponseEntity.ok(buildCartResponse(cartItems));
    }

    @DeleteMapping("/items/{cartItemId}")
    public ResponseEntity<Map<String, Object>> removeFromCart(@PathVariable Long cartItemId,
                                                              @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(401).build();
        }
        cartItemService.removeFromCart(userPrincipal.getUser().getId(), cartItemId);
        List<CartItem> cartItems = cartItemService.getCartForUser(userPrincipal.getUser().getId());
        return ResponseEntity.ok(buildCartResponse(cartItems));
    }

    @DeleteMapping
    public ResponseEntity<Void> clearCart(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(401).build();
        }
        cartItemService.clearCart(userPrincipal.getUser().getId());
        return ResponseEntity.ok().build();
    }

    private Map<String, Object> buildCartResponse(List<CartItem> cartItems) {
        Map<String, Object> response = new HashMap<>();
        if (cartItems.isEmpty()) {
            response.put("restaurantId", null);
            response.put("restaurantName", null);
            response.put("items", new ArrayList<>());
            return response;
        }

        CartItem firstItem = cartItems.get(0);
        response.put("restaurantId", firstItem.getMenuItem().getRestaurant().getId());
        response.put("restaurantName", firstItem.getMenuItem().getRestaurant().getName());

        List<Map<String, Object>> itemsList = new ArrayList<>();
        for (CartItem ci : cartItems) {
            Map<String, Object> itemMap = new HashMap<>();
            itemMap.put("id", ci.getId());
            itemMap.put("menuItemId", ci.getMenuItem().getId());
            itemMap.put("name", ci.getMenuItem().getName());
            itemMap.put("price", ci.getMenuItem().getPrice());
            itemMap.put("imageUrl", ci.getMenuItem().getImageUrl());
            itemMap.put("quantity", ci.getQuantity());
            itemsList.add(itemMap);
        }
        response.put("items", itemsList);
        return response;
    }
}
