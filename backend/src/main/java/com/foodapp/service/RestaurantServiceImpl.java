package com.foodapp.service;

import com.foodapp.dto.MenuItemDto;
import com.foodapp.dto.RestaurantDto;
import com.foodapp.entity.MenuItem;
import com.foodapp.entity.Restaurant;
import com.foodapp.exception.ResourceNotFoundException;
import com.foodapp.repository.MenuItemRepository;
import com.foodapp.repository.RestaurantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RestaurantServiceImpl implements RestaurantService {

    private final RestaurantRepository restaurantRepository;
    private final MenuItemRepository menuItemRepository;

    @Autowired
    public RestaurantServiceImpl(RestaurantRepository restaurantRepository, MenuItemRepository menuItemRepository) {
        this.restaurantRepository = restaurantRepository;
        this.menuItemRepository = menuItemRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<RestaurantDto> getAllActiveRestaurants() {
        List<Restaurant> restaurants = restaurantRepository.findByIsActiveTrue();
        return restaurants.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public RestaurantDto getRestaurantById(Long id) {
        Restaurant restaurant = restaurantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found with id: " + id));
        return convertToDto(restaurant);
    }

    @Override
    @Transactional(readOnly = true)
    public List<MenuItemDto> getRestaurantMenu(Long restaurantId) {
        // Ensure restaurant exists
        if (!restaurantRepository.existsById(restaurantId)) {
            throw new ResourceNotFoundException("Restaurant not found with id: " + restaurantId);
        }
        List<MenuItem> items = menuItemRepository.findByRestaurantIdAndIsAvailableTrue(restaurantId);
        return items.stream()
                .map(this::convertMenuItemToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<RestaurantDto> getRestaurantsByOwnerId(Long ownerId) {
        return restaurantRepository.findByOwnerId(ownerId).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<MenuItemDto> getRestaurantMenuForOwner(Long restaurantId) {
        if (!restaurantRepository.existsById(restaurantId)) {
            throw new ResourceNotFoundException("Restaurant not found with id: " + restaurantId);
        }
        return menuItemRepository.findByRestaurantId(restaurantId).stream()
                .map(this::convertMenuItemToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public MenuItemDto addMenuItem(Long restaurantId, MenuItemDto menuItemDto) {
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found with id: " + restaurantId));
        
        MenuItem menuItem = MenuItem.builder()
                .restaurant(restaurant)
                .name(menuItemDto.getName())
                .description(menuItemDto.getDescription())
                .price(menuItemDto.getPrice())
                .imageUrl(menuItemDto.getImageUrl())
                .category(menuItemDto.getCategory())
                .isVeg(menuItemDto.isVeg())
                .isAvailable(menuItemDto.isAvailable())
                .build();
        
        MenuItem savedItem = menuItemRepository.save(menuItem);
        return convertMenuItemToDto(savedItem);
    }

    @Override
    @Transactional
    public MenuItemDto updateMenuItem(Long itemId, MenuItemDto menuItemDto) {
        MenuItem menuItem = menuItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found with id: " + itemId));
        
        menuItem.setName(menuItemDto.getName());
        menuItem.setDescription(menuItemDto.getDescription());
        menuItem.setPrice(menuItemDto.getPrice());
        menuItem.setImageUrl(menuItemDto.getImageUrl());
        menuItem.setCategory(menuItemDto.getCategory());
        menuItem.setVeg(menuItemDto.isVeg());
        menuItem.setAvailable(menuItemDto.isAvailable());
        
        MenuItem savedItem = menuItemRepository.save(menuItem);
        return convertMenuItemToDto(savedItem);
    }

    @Override
    @Transactional
    public void deleteMenuItem(Long itemId) {
        if (!menuItemRepository.existsById(itemId)) {
            throw new ResourceNotFoundException("Menu item not found with id: " + itemId);
        }
        menuItemRepository.deleteById(itemId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<RestaurantDto> getAllRestaurants() {
        return restaurantRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public RestaurantDto updateRestaurantStatus(Long id, boolean active) {
        Restaurant restaurant = restaurantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found with id: " + id));
        restaurant.setActive(active);
        Restaurant savedRestaurant = restaurantRepository.save(restaurant);
        return convertToDto(savedRestaurant);
    }

    @Override
    @Transactional
    public RestaurantDto updateRestaurantProfile(Long id, RestaurantDto restaurantDto) {
        Restaurant restaurant = restaurantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found with id: " + id));
        
        restaurant.setName(restaurantDto.getName());
        restaurant.setDescription(restaurantDto.getDescription());
        restaurant.setCuisineType(restaurantDto.getCuisineType());
        restaurant.setAddress(restaurantDto.getAddress());
        restaurant.setPhone(restaurantDto.getPhone());
        restaurant.setImageUrl(restaurantDto.getImageUrl());
        restaurant.setCoverImageUrl(restaurantDto.getCoverImageUrl());
        restaurant.setGstNumber(restaurantDto.getGstNumber());
        restaurant.setFssaiLicense(restaurantDto.getFssaiLicense());
        restaurant.setOpeningHours(restaurantDto.getOpeningHours());
        
        if (restaurantDto.getDeliveryRadius() != null) {
            restaurant.setDeliveryRadius(restaurantDto.getDeliveryRadius());
        }
        
        restaurant.setBankAccount(restaurantDto.getBankAccount());
        restaurant.setBankIfsc(restaurantDto.getBankIfsc());
        
        Restaurant saved = restaurantRepository.save(restaurant);
        return convertToDto(saved);
    }

    private RestaurantDto convertToDto(Restaurant restaurant) {
        if (restaurant == null) return null;
        return RestaurantDto.builder()
                .id(restaurant.getId())
                .name(restaurant.getName())
                .description(restaurant.getDescription())
                .cuisineType(restaurant.getCuisineType())
                .address(restaurant.getAddress())
                .phone(restaurant.getPhone())
                .imageUrl(restaurant.getImageUrl())
                .isActive(restaurant.isActive())
                .coverImageUrl(restaurant.getCoverImageUrl())
                .gstNumber(restaurant.getGstNumber())
                .fssaiLicense(restaurant.getFssaiLicense())
                .openingHours(restaurant.getOpeningHours())
                .deliveryRadius(restaurant.getDeliveryRadius())
                .bankAccount(restaurant.getBankAccount())
                .bankIfsc(restaurant.getBankIfsc())
                .rating(restaurant.getRating())
                .build();
    }

    private MenuItemDto convertMenuItemToDto(MenuItem menuItem) {
        if (menuItem == null) return null;
        return MenuItemDto.builder()
                .id(menuItem.getId())
                .name(menuItem.getName())
                .description(menuItem.getDescription())
                .price(menuItem.getPrice())
                .imageUrl(menuItem.getImageUrl())
                .category(menuItem.getCategory())
                .isVeg(menuItem.isVeg())
                .isAvailable(menuItem.isAvailable())
                .build();
    }
}
