package com.foodapp.dto;

public class RestaurantDto {
    private Long id;
    private String name;
    private String description;
    private String cuisineType;
    private String address;
    private String phone;
    private String imageUrl;
    private boolean isActive;

    // Profile and business details
    private String coverImageUrl;
    private String gstNumber;
    private String fssaiLicense;
    private String openingHours;
    private Double deliveryRadius;
    private String bankAccount;
    private String bankIfsc;
    private Double rating;

    public RestaurantDto() {
    }

    public RestaurantDto(Long id, String name, String description, String cuisineType, String address, String phone, String imageUrl, boolean isActive) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.cuisineType = cuisineType;
        this.address = address;
        this.phone = phone;
        this.imageUrl = imageUrl;
        this.isActive = isActive;
    }

    public static RestaurantDtoBuilder builder() {
        return new RestaurantDtoBuilder();
    }

    public static class RestaurantDtoBuilder {
        private Long id;
        private String name;
        private String description;
        private String cuisineType;
        private String address;
        private String phone;
        private String imageUrl;
        private boolean isActive;

        private String coverImageUrl;
        private String gstNumber;
        private String fssaiLicense;
        private String openingHours;
        private Double deliveryRadius;
        private String bankAccount;
        private String bankIfsc;
        private Double rating;

        RestaurantDtoBuilder() {}

        public RestaurantDtoBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public RestaurantDtoBuilder name(String name) {
            this.name = name;
            return this;
        }

        public RestaurantDtoBuilder description(String description) {
            this.description = description;
            return this;
        }

        public RestaurantDtoBuilder cuisineType(String cuisineType) {
            this.cuisineType = cuisineType;
            return this;
        }

        public RestaurantDtoBuilder address(String address) {
            this.address = address;
            return this;
        }

        public RestaurantDtoBuilder phone(String phone) {
            this.phone = phone;
            return this;
        }

        public RestaurantDtoBuilder imageUrl(String imageUrl) {
            this.imageUrl = imageUrl;
            return this;
        }

        public RestaurantDtoBuilder isActive(boolean isActive) {
            this.isActive = isActive;
            return this;
        }

        public RestaurantDtoBuilder coverImageUrl(String coverImageUrl) { this.coverImageUrl = coverImageUrl; return this; }
        public RestaurantDtoBuilder gstNumber(String gstNumber) { this.gstNumber = gstNumber; return this; }
        public RestaurantDtoBuilder fssaiLicense(String fssaiLicense) { this.fssaiLicense = fssaiLicense; return this; }
        public RestaurantDtoBuilder openingHours(String openingHours) { this.openingHours = openingHours; return this; }
        public RestaurantDtoBuilder deliveryRadius(Double deliveryRadius) { this.deliveryRadius = deliveryRadius; return this; }
        public RestaurantDtoBuilder bankAccount(String bankAccount) { this.bankAccount = bankAccount; return this; }
        public RestaurantDtoBuilder bankIfsc(String bankIfsc) { this.bankIfsc = bankIfsc; return this; }
        public RestaurantDtoBuilder rating(Double rating) { this.rating = rating; return this; }

        public RestaurantDto build() {
            RestaurantDto dto = new RestaurantDto(id, name, description, cuisineType, address, phone, imageUrl, isActive);
            dto.setCoverImageUrl(this.coverImageUrl);
            dto.setGstNumber(this.gstNumber);
            dto.setFssaiLicense(this.fssaiLicense);
            dto.setOpeningHours(this.openingHours);
            dto.setDeliveryRadius(this.deliveryRadius);
            dto.setBankAccount(this.bankAccount);
            dto.setBankIfsc(this.bankIfsc);
            dto.setRating(this.rating);
            return dto;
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

    public String getCuisineType() {
        return cuisineType;
    }

    public void setCuisineType(String cuisineType) {
        this.cuisineType = cuisineType;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public boolean isActive() {
        return isActive;
    }

    public void setActive(boolean active) {
        isActive = active;
    }

    public String getCoverImageUrl() { return coverImageUrl; }
    public void setCoverImageUrl(String coverImageUrl) { this.coverImageUrl = coverImageUrl; }

    public String getGstNumber() { return gstNumber; }
    public void setGstNumber(String gstNumber) { this.gstNumber = gstNumber; }

    public String getFssaiLicense() { return fssaiLicense; }
    public void setFssaiLicense(String fssaiLicense) { this.fssaiLicense = fssaiLicense; }

    public String getOpeningHours() { return openingHours; }
    public void setOpeningHours(String openingHours) { this.openingHours = openingHours; }

    public Double getDeliveryRadius() { return deliveryRadius; }
    public void setDeliveryRadius(Double deliveryRadius) { this.deliveryRadius = deliveryRadius; }

    public String getBankAccount() { return bankAccount; }
    public void setBankAccount(String bankAccount) { this.bankAccount = bankAccount; }

    public String getBankIfsc() { return bankIfsc; }
    public void setBankIfsc(String bankIfsc) { this.bankIfsc = bankIfsc; }

    public Double getRating() { return rating; }
    public void setRating(Double rating) { this.rating = rating; }
}
