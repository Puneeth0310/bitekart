package com.foodapp.dto;

public class MenuItemDto {
    private Long id;
    private String name;
    private String description;
    private Double price;
    private String imageUrl;
    private String category;
    private boolean isVeg;
    private boolean isAvailable;

    public MenuItemDto() {
    }

    public MenuItemDto(Long id, String name, String description, Double price, String imageUrl, String category, boolean isVeg, boolean isAvailable) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.price = price;
        this.imageUrl = imageUrl;
        this.category = category;
        this.isVeg = isVeg;
        this.isAvailable = isAvailable;
    }

    public static MenuItemDtoBuilder builder() {
        return new MenuItemDtoBuilder();
    }

    public static class MenuItemDtoBuilder {
        private Long id;
        private String name;
        private String description;
        private Double price;
        private String imageUrl;
        private String category;
        private boolean isVeg;
        private boolean isAvailable;

        MenuItemDtoBuilder() {}

        public MenuItemDtoBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public MenuItemDtoBuilder name(String name) {
            this.name = name;
            return this;
        }

        public MenuItemDtoBuilder description(String description) {
            this.description = description;
            return this;
        }

        public MenuItemDtoBuilder price(Double price) {
            this.price = price;
            return this;
        }

        public MenuItemDtoBuilder imageUrl(String imageUrl) {
            this.imageUrl = imageUrl;
            return this;
        }

        public MenuItemDtoBuilder category(String category) {
            this.category = category;
            return this;
        }

        public MenuItemDtoBuilder isVeg(boolean isVeg) {
            this.isVeg = isVeg;
            return this;
        }

        public MenuItemDtoBuilder isAvailable(boolean isAvailable) {
            this.isAvailable = isAvailable;
            return this;
        }

        public MenuItemDto build() {
            return new MenuItemDto(id, name, description, price, imageUrl, category, isVeg, isAvailable);
        }
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public boolean isVeg() {
        return isVeg;
    }

    public void setVeg(boolean veg) {
        isVeg = veg;
    }

    public boolean isAvailable() {
        return isAvailable;
    }

    public void setAvailable(boolean available) {
        isAvailable = available;
    }
}
