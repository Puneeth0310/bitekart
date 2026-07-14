package com.foodapp.controller;

import com.foodapp.dto.MenuItemDto;
import com.foodapp.dto.RestaurantDto;
import com.foodapp.security.UserPrincipal;
import com.foodapp.service.RestaurantService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/restaurants")
public class RestaurantController {

    private final RestaurantService restaurantService;

    @Autowired
    public RestaurantController(RestaurantService restaurantService) {
        this.restaurantService = restaurantService;
    }

    @GetMapping
    public ResponseEntity<List<RestaurantDto>> getAllRestaurants() {
        return ResponseEntity.ok(restaurantService.getAllActiveRestaurants());
    }

    @GetMapping("/{id}")
    public ResponseEntity<RestaurantDto> getRestaurantById(@PathVariable Long id) {
        return ResponseEntity.ok(restaurantService.getRestaurantById(id));
    }

    @GetMapping("/{id}/menu")
    public ResponseEntity<List<MenuItemDto>> getRestaurantMenu(@PathVariable Long id) {
        return ResponseEntity.ok(restaurantService.getRestaurantMenu(id));
    }

    @GetMapping("/owner")
    @PreAuthorize("hasAnyRole('RESTAURANT_OWNER', 'ADMIN')")
    public ResponseEntity<List<RestaurantDto>> getOwnerRestaurants(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        List<RestaurantDto> restaurants = restaurantService.getRestaurantsByOwnerId(userPrincipal.getUser().getId());
        return ResponseEntity.ok(restaurants);
    }

    @GetMapping("/{id}/owner-menu")
    @PreAuthorize("hasAnyRole('RESTAURANT_OWNER', 'ADMIN')")
    public ResponseEntity<List<MenuItemDto>> getRestaurantMenuForOwner(@PathVariable Long id,
                                                                       @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        List<MenuItemDto> menu = restaurantService.getRestaurantMenuForOwner(id);
        return ResponseEntity.ok(menu);
    }

    @PostMapping("/{id}/menu")
    @PreAuthorize("hasAnyRole('RESTAURANT_OWNER', 'ADMIN')")
    public ResponseEntity<MenuItemDto> addMenuItem(@PathVariable Long id,
                                                   @RequestBody MenuItemDto menuItemDto,
                                                   @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        MenuItemDto savedItem = restaurantService.addMenuItem(id, menuItemDto);
        return new ResponseEntity<>(savedItem, HttpStatus.CREATED);
    }

    @PutMapping("/menu/{itemId}")
    @PreAuthorize("hasAnyRole('RESTAURANT_OWNER', 'ADMIN')")
    public ResponseEntity<MenuItemDto> updateMenuItem(@PathVariable Long itemId,
                                                      @RequestBody MenuItemDto menuItemDto,
                                                      @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        MenuItemDto updatedItem = restaurantService.updateMenuItem(itemId, menuItemDto);
        return ResponseEntity.ok(updatedItem);
    }

    @DeleteMapping("/menu/{itemId}")
    @PreAuthorize("hasAnyRole('RESTAURANT_OWNER', 'ADMIN')")
    public ResponseEntity<String> deleteMenuItem(@PathVariable Long itemId,
                                                 @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        restaurantService.deleteMenuItem(itemId);
        return ResponseEntity.ok("Menu item deleted successfully");
    }

    @PutMapping("/{id}/profile")
    @PreAuthorize("hasAnyRole('RESTAURANT_OWNER', 'ADMIN')")
    public ResponseEntity<RestaurantDto> updateRestaurantProfile(@PathVariable Long id,
                                                                 @RequestBody RestaurantDto restaurantDto,
                                                                 @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        RestaurantDto updated = restaurantService.updateRestaurantProfile(id, restaurantDto);
        return ResponseEntity.ok(updated);
    }
}
