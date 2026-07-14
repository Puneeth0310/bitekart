package com.foodapp.service;

import com.foodapp.dto.AuthResponse;
import com.foodapp.dto.LoginRequest;
import com.foodapp.dto.RegisterRequest;
import com.foodapp.dto.UserDto;
import com.foodapp.entity.User;
import jakarta.servlet.http.HttpServletResponse;

public interface AuthService {
    UserDto register(RegisterRequest registerRequest);
    AuthResponse login(LoginRequest loginRequest, HttpServletResponse response);
    void logout(HttpServletResponse response);
    UserDto convertToDto(User user);
    UserDto updateProfile(Long userId, UserDto userDto);
    void changePassword(Long userId, String oldPassword, String newPassword);
    void deleteAccount(Long userId);
}
