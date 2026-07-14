package com.foodapp.dto;

public class AuthResponse {
    private UserDto user;
    private String message;

    // Constructors
    public AuthResponse() {
    }

    public AuthResponse(UserDto user, String message) {
        this.user = user;
        this.message = message;
    }

    // Getters and Setters
    public UserDto getUser() {
        return user;
    }

    public void setUser(UserDto user) {
        this.user = user;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
