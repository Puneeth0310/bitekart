package com.foodapp.dto;

public class AddressDto {
    private Long id;
    private String addressLine;
    private String city;
    private String state;
    private String zipCode;
    private Double latitude;
    private Double longitude;
    private String label;
    private boolean isDefault;

    // Constructors
    public AddressDto() {
    }

    public AddressDto(Long id, String addressLine, String city, String state, String zipCode, Double latitude, Double longitude, String label, boolean isDefault) {
        this.id = id;
        this.addressLine = addressLine;
        this.city = city;
        this.state = state;
        this.zipCode = zipCode;
        this.latitude = latitude;
        this.longitude = longitude;
        this.label = label;
        this.isDefault = isDefault;
    }

    // Builder
    public static AddressDtoBuilder builder() {
        return new AddressDtoBuilder();
    }

    public static class AddressDtoBuilder {
        private Long id;
        private String addressLine;
        private String city;
        private String state;
        private String zipCode;
        private Double latitude;
        private Double longitude;
        private String label;
        private boolean isDefault;

        AddressDtoBuilder() {}

        public AddressDtoBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public AddressDtoBuilder addressLine(String addressLine) {
            this.addressLine = addressLine;
            return this;
        }

        public AddressDtoBuilder city(String city) {
            this.city = city;
            return this;
        }

        public AddressDtoBuilder state(String state) {
            this.state = state;
            return this;
        }

        public AddressDtoBuilder zipCode(String zipCode) {
            this.zipCode = zipCode;
            return this;
        }

        public AddressDtoBuilder latitude(Double latitude) {
            this.latitude = latitude;
            return this;
        }

        public AddressDtoBuilder longitude(Double longitude) {
            this.longitude = longitude;
            return this;
        }

        public AddressDtoBuilder label(String label) {
            this.label = label;
            return this;
        }

        public AddressDtoBuilder isDefault(boolean isDefault) {
            this.isDefault = isDefault;
            return this;
        }

        public AddressDto build() {
            return new AddressDto(id, addressLine, city, state, zipCode, latitude, longitude, label, isDefault);
        }
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getAddressLine() {
        return addressLine;
    }

    public void setAddressLine(String addressLine) {
        this.addressLine = addressLine;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public String getZipCode() {
        return zipCode;
    }

    public void setZipCode(String zipCode) {
        this.zipCode = zipCode;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public String getLabel() {
        return label;
    }

    public void setLabel(String label) {
        this.label = label;
    }

    public boolean isDefault() {
        return isDefault;
    }

    public void setDefault(boolean isDefault) {
        this.isDefault = isDefault;
    }
}
