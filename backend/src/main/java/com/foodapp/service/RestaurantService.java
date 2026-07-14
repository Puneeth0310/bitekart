package com.foodapp.service;

import com.foodapp.dto.MenuItemDto;
import com.foodapp.dto.RestaurantDto;

import java.util.List;

public interface RestaurantService {
    List<RestaurantDto> getAllActiveRestaurants();
    RestaurantDto getRestaurantById(Long id);
    List<MenuItemDto> getRestaurantMenu(Long restaurantId);
    List<RestaurantDto> getRestaurantsByOwnerId(Long ownerId);
    List<MenuItemDto> getRestaurantMenuForOwner(Long restaurantId);
    MenuItemDto addMenuItem(Long restaurantId, MenuItemDto menuItemDto);
    MenuItemDto updateMenuItem(Long itemId, MenuItemDto menuItemDto);
    void deleteMenuItem(Long itemId);
    List<RestaurantDto> getAllRestaurants();
    RestaurantDto updateRestaurantStatus(Long id, boolean active);
    RestaurantDto updateRestaurantProfile(Long id, RestaurantDto restaurantDto);
}
