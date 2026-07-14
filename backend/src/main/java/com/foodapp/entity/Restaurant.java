package com.foodapp.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "restaurants")
public class Restaurant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String description;

    @Column(name = "cuisine_type")
    private String cuisineType;

    private String address;

    private String phone;

    @Column(name = "image_url")
    private String imageUrl;

    @Column(name = "is_active")
    private boolean isActive = true;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id")
    private User owner;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Profile and business details
    @Column(name = "cover_image_url")
    private String coverImageUrl;

    @Column(name = "gst_number")
    private String gstNumber;

    @Column(name = "fssai_license")
    private String fssaiLicense;

    @Column(name = "opening_hours")
    private String openingHours;

    @Column(name = "delivery_radius")
    private Double deliveryRadius = 5.0;

    @Column(name = "bank_account")
    private String bankAccount;

    @Column(name = "bank_ifsc")
    private String bankIfsc;

    @Column(name = "rating")
    private Double rating = 4.5;

    public Restaurant() {
    }

    public Restaurant(Long id, String name, String description, String cuisineType, String address, String phone, String imageUrl, boolean isActive, User owner, LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.cuisineType = cuisineType;
        this.address = address;
        this.phone = phone;
        this.imageUrl = imageUrl;
        this.isActive = isActive;
        this.owner = owner;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public static RestaurantBuilder builder() {
        return new RestaurantBuilder();
    }

    public static class RestaurantBuilder {
        private Long id;
        private String name;
        private String description;
        private String cuisineType;
        private String address;
        private String phone;
        private String imageUrl;
        private boolean isActive = true;
        private User owner;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        private String coverImageUrl;
        private String gstNumber;
        private String fssaiLicense;
        private String openingHours;
        private Double deliveryRadius;
        private String bankAccount;
        private String bankIfsc;
        private Double rating;

        RestaurantBuilder() {}

        public RestaurantBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public RestaurantBuilder name(String name) {
            this.name = name;
            return this;
        }

        public RestaurantBuilder description(String description) {
            this.description = description;
            return this;
        }

        public RestaurantBuilder cuisineType(String cuisineType) {
            this.cuisineType = cuisineType;
            return this;
        }

        public RestaurantBuilder address(String address) {
            this.address = address;
            return this;
        }

        public RestaurantBuilder phone(String phone) {
            this.phone = phone;
            return this;
        }

        public RestaurantBuilder imageUrl(String imageUrl) {
            this.imageUrl = imageUrl;
            return this;
        }

        public RestaurantBuilder isActive(boolean isActive) {
            this.isActive = isActive;
            return this;
        }

        public RestaurantBuilder owner(User owner) {
            this.owner = owner;
            return this;
        }

        public RestaurantBuilder coverImageUrl(String coverImageUrl) { this.coverImageUrl = coverImageUrl; return this; }
        public RestaurantBuilder gstNumber(String gstNumber) { this.gstNumber = gstNumber; return this; }
        public RestaurantBuilder fssaiLicense(String fssaiLicense) { this.fssaiLicense = fssaiLicense; return this; }
        public RestaurantBuilder openingHours(String openingHours) { this.openingHours = openingHours; return this; }
        public RestaurantBuilder deliveryRadius(Double deliveryRadius) { this.deliveryRadius = deliveryRadius; return this; }
        public RestaurantBuilder bankAccount(String bankAccount) { this.bankAccount = bankAccount; return this; }
        public RestaurantBuilder bankIfsc(String bankIfsc) { this.bankIfsc = bankIfsc; return this; }
        public RestaurantBuilder rating(Double rating) { this.rating = rating; return this; }

        public Restaurant build() {
            Restaurant r = new Restaurant(id, name, description, cuisineType, address, phone, imageUrl, isActive, owner, createdAt, updatedAt);
            r.setCoverImageUrl(this.coverImageUrl);
            r.setGstNumber(this.gstNumber);
            r.setFssaiLicense(this.fssaiLicense);
            r.setOpeningHours(this.openingHours);
            if (this.deliveryRadius != null) r.setDeliveryRadius(this.deliveryRadius);
            r.setBankAccount(this.bankAccount);
            r.setBankIfsc(this.bankIfsc);
            if (this.rating != null) r.setRating(this.rating);
            return r;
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

    public User getOwner() {
        return owner;
    }

    public void setOwner(User owner) {
        this.owner = owner;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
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
