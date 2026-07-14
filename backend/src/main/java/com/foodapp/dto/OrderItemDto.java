package com.foodapp.dto;

public class OrderItemDto {
    private Long id;
    private Long menuItemId;
    private String menuItemName;
    private Integer quantity;
    private Double price;

    public OrderItemDto() {
    }

    public OrderItemDto(Long id, Long menuItemId, String menuItemName, Integer quantity, Double price) {
        this.id = id;
        this.menuItemId = menuItemId;
        this.menuItemName = menuItemName;
        this.quantity = quantity;
        this.price = price;
    }

    public static OrderItemDtoBuilder builder() {
        return new OrderItemDtoBuilder();
    }

    public static class OrderItemDtoBuilder {
        private Long id;
        private Long menuItemId;
        private String menuItemName;
        private Integer quantity;
        private Double price;

        OrderItemDtoBuilder() {}

        public OrderItemDtoBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public OrderItemDtoBuilder menuItemId(Long menuItemId) {
            this.menuItemId = menuItemId;
            return this;
        }

        public OrderItemDtoBuilder menuItemName(String menuItemName) {
            this.menuItemName = menuItemName;
            return this;
        }

        public OrderItemDtoBuilder quantity(Integer quantity) {
            this.quantity = quantity;
            return this;
        }

        public OrderItemDtoBuilder price(Double price) {
            this.price = price;
            return this;
        }

        public OrderItemDto build() {
            return new OrderItemDto(id, menuItemId, menuItemName, quantity, price);
        }
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getMenuItemId() {
        return menuItemId;
    }

    public void setMenuItemId(Long menuItemId) {
        this.menuItemId = menuItemId;
    }

    public String getMenuItemName() {
        return menuItemName;
    }

    public void setMenuItemName(String menuItemName) {
        this.menuItemName = menuItemName;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }
}
