package com.foodapp.dto;

import com.foodapp.entity.Role;
import java.util.List;

public class UserDto {
    private Long id;
    private String email;
    private String firstName;
    private String lastName;
    private String phone;
    private Role role;
    private String status;
    private List<AddressDto> addresses;

    // Profile fields
    private String dob;
    private String gender;
    private String profilePictureUrl;
    private String vehicleType;
    private String vehicleNumber;
    private String licenseNumber;
    private String aadhaarNumber;
    private String panNumber;
    private String bankAccount;
    private String bankIfsc;
    private Boolean availabilityStatus;
    private Double rating;

    // Constructors
    public UserDto() {
    }

    public UserDto(Long id, String email, String firstName, String lastName, String phone, Role role, String status, List<AddressDto> addresses) {
        this.id = id;
        this.email = email;
        this.firstName = firstName;
        this.lastName = lastName;
        this.phone = phone;
        this.role = role;
        this.status = status;
        this.addresses = addresses;
    }

    // Builder
    public static UserDtoBuilder builder() {
        return new UserDtoBuilder();
    }

    public static class UserDtoBuilder {
        private Long id;
        private String email;
        private String firstName;
        private String lastName;
        private String phone;
        private Role role;
        private String status;
        private List<AddressDto> addresses;

        private String dob;
        private String gender;
        private String profilePictureUrl;
        private String vehicleType;
        private String vehicleNumber;
        private String licenseNumber;
        private String aadhaarNumber;
        private String panNumber;
        private String bankAccount;
        private String bankIfsc;
        private Boolean availabilityStatus;
        private Double rating;

        UserDtoBuilder() {}

        public UserDtoBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public UserDtoBuilder email(String email) {
            this.email = email;
            return this;
        }

        public UserDtoBuilder firstName(String firstName) {
            this.firstName = firstName;
            return this;
        }

        public UserDtoBuilder lastName(String lastName) {
            this.lastName = lastName;
            return this;
        }

        public UserDtoBuilder phone(String phone) {
            this.phone = phone;
            return this;
        }

        public UserDtoBuilder role(Role role) {
            this.role = role;
            return this;
        }

        public UserDtoBuilder status(String status) {
            this.status = status;
            return this;
        }

        public UserDtoBuilder addresses(List<AddressDto> addresses) {
            this.addresses = addresses;
            return this;
        }

        public UserDtoBuilder dob(String dob) { this.dob = dob; return this; }
        public UserDtoBuilder gender(String gender) { this.gender = gender; return this; }
        public UserDtoBuilder profilePictureUrl(String profilePictureUrl) { this.profilePictureUrl = profilePictureUrl; return this; }
        public UserDtoBuilder vehicleType(String vehicleType) { this.vehicleType = vehicleType; return this; }
        public UserDtoBuilder vehicleNumber(String vehicleNumber) { this.vehicleNumber = vehicleNumber; return this; }
        public UserDtoBuilder licenseNumber(String licenseNumber) { this.licenseNumber = licenseNumber; return this; }
        public UserDtoBuilder aadhaarNumber(String aadhaarNumber) { this.aadhaarNumber = aadhaarNumber; return this; }
        public UserDtoBuilder panNumber(String panNumber) { this.panNumber = panNumber; return this; }
        public UserDtoBuilder bankAccount(String bankAccount) { this.bankAccount = bankAccount; return this; }
        public UserDtoBuilder bankIfsc(String bankIfsc) { this.bankIfsc = bankIfsc; return this; }
        public UserDtoBuilder availabilityStatus(Boolean availabilityStatus) { this.availabilityStatus = availabilityStatus; return this; }
        public UserDtoBuilder rating(Double rating) { this.rating = rating; return this; }

        public UserDto build() {
            UserDto dto = new UserDto(id, email, firstName, lastName, phone, role, status, addresses);
            dto.setDob(this.dob);
            dto.setGender(this.gender);
            dto.setProfilePictureUrl(this.profilePictureUrl);
            dto.setVehicleType(this.vehicleType);
            dto.setVehicleNumber(this.vehicleNumber);
            dto.setLicenseNumber(this.licenseNumber);
            dto.setAadhaarNumber(this.aadhaarNumber);
            dto.setPanNumber(this.panNumber);
            dto.setBankAccount(this.bankAccount);
            dto.setBankIfsc(this.bankIfsc);
            dto.setAvailabilityStatus(this.availabilityStatus);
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

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public List<AddressDto> getAddresses() {
        return addresses;
    }

    public void setAddresses(List<AddressDto> addresses) {
        this.addresses = addresses;
    }

    public String getDob() { return dob; }
    public void setDob(String dob) { this.dob = dob; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public String getProfilePictureUrl() { return profilePictureUrl; }
    public void setProfilePictureUrl(String profilePictureUrl) { this.profilePictureUrl = profilePictureUrl; }

    public String getVehicleType() { return vehicleType; }
    public void setVehicleType(String vehicleType) { this.vehicleType = vehicleType; }

    public String getVehicleNumber() { return vehicleNumber; }
    public void setVehicleNumber(String vehicleNumber) { this.vehicleNumber = vehicleNumber; }

    public String getLicenseNumber() { return licenseNumber; }
    public void setLicenseNumber(String licenseNumber) { this.licenseNumber = licenseNumber; }

    public String getAadhaarNumber() { return aadhaarNumber; }
    public void setAadhaarNumber(String aadhaarNumber) { this.aadhaarNumber = aadhaarNumber; }

    public String getPanNumber() { return panNumber; }
    public void setPanNumber(String panNumber) { this.panNumber = panNumber; }

    public String getBankAccount() { return bankAccount; }
    public void setBankAccount(String bankAccount) { this.bankAccount = bankAccount; }

    public String getBankIfsc() { return bankIfsc; }
    public void setBankIfsc(String bankIfsc) { this.bankIfsc = bankIfsc; }

    public Boolean getAvailabilityStatus() { return availabilityStatus; }
    public void setAvailabilityStatus(Boolean availabilityStatus) { this.availabilityStatus = availabilityStatus; }

    public Double getRating() { return rating; }
    public void setRating(Double rating) { this.rating = rating; }
}
