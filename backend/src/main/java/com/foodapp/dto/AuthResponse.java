package com.foodapp.dto;

public class AuthResponse {
    private UserDto user;
    private String token;
    private String message;

    // Constructors
    public AuthResponse() {
    }

    public AuthResponse(UserDto user, String message) {
        this.user = user;
        this.message = message;
    }

    public AuthResponse(UserDto user, String token, String message) {
        this.user = user;
        this.token = token;
        this.message = message;
    }

    // Getters and Setters
    public UserDto getUser() {
        return user;
    }

    public void setUser(UserDto user) {
        this.user = user;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
