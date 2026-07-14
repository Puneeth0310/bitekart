package com.foodapp.service;

import com.foodapp.entity.CartItem;
import java.util.List;

public interface CartItemService {
    List<CartItem> getCartForUser(Long userId);
    CartItem addToCart(Long userId, Long menuItemId, int quantity);
    CartItem updateQuantity(Long userId, Long cartItemId, int quantity);
    void removeFromCart(Long userId, Long cartItemId);
    void clearCart(Long userId);
}
