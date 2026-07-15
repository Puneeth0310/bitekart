package com.foodapp.service;

import com.foodapp.dto.AddressDto;
import com.foodapp.dto.AuthResponse;
import com.foodapp.dto.LoginRequest;
import com.foodapp.dto.RegisterRequest;
import com.foodapp.dto.UserDto;
import com.foodapp.entity.User;
import com.foodapp.exception.BadRequestException;
import com.foodapp.repository.UserRepository;
import com.foodapp.security.JwtTokenProvider;
import com.foodapp.security.UserPrincipal;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.stream.Collectors;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;

    @Autowired
    public AuthServiceImpl(UserRepository userRepository,
                           PasswordEncoder passwordEncoder,
                           AuthenticationManager authenticationManager,
                           JwtTokenProvider tokenProvider) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.tokenProvider = tokenProvider;
    }

    @Override
    @Transactional
    public UserDto register(RegisterRequest registerRequest) {
        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new BadRequestException("Email index is already registered");
        }

        User user = User.builder()
                .email(registerRequest.getEmail())
                .password(passwordEncoder.encode(registerRequest.getPassword()))
                .firstName(registerRequest.getFirstName())
                .lastName(registerRequest.getLastName())
                .phone(registerRequest.getPhone())
                .role(registerRequest.getRole())
                .status("ACTIVE")
                .build();

        User savedUser = userRepository.save(user);
        return convertToDto(savedUser);
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest loginRequest, HttpServletResponse response) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getEmail(),
                        loginRequest.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        String token = tokenProvider.generateToken(userPrincipal);

        // Create HTTP-only Cookie for JWT token session
        Cookie cookie = new Cookie("token", token);
        cookie.setHttpOnly(true);
        cookie.setSecure(false); // set to true in production with HTTPS
        cookie.setPath("/");
        cookie.setMaxAge(24 * 60 * 60); // 1 day
        response.addCookie(cookie);

        UserDto userDto = convertToDto(userPrincipal.getUser());
        return new AuthResponse(userDto, token, "Login successful");
    }

    @Override
    public void logout(HttpServletResponse response) {
        Cookie cookie = new Cookie("token", null);
        cookie.setHttpOnly(true);
        cookie.setSecure(false);
        cookie.setPath("/");
        cookie.setMaxAge(0);
        response.addCookie(cookie);
    }

    @Override
    public UserDto convertToDto(User user) {
        if (user == null) return null;

        return UserDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .phone(user.getPhone())
                .role(user.getRole())
                .status(user.getStatus())
                .dob(user.getDob())
                .gender(user.getGender())
                .profilePictureUrl(user.getProfilePictureUrl())
                .vehicleType(user.getVehicleType())
                .vehicleNumber(user.getVehicleNumber())
                .licenseNumber(user.getLicenseNumber())
                .aadhaarNumber(user.getAadhaarNumber())
                .panNumber(user.getPanNumber())
                .bankAccount(user.getBankAccount())
                .bankIfsc(user.getBankIfsc())
                .availabilityStatus(user.getAvailabilityStatus())
                .rating(user.getRating())
                .addresses(user.getAddresses() == null ? Collections.emptyList() :
                        user.getAddresses().stream()
                                .map(addr -> AddressDto.builder()
                                        .id(addr.getId())
                                        .addressLine(addr.getAddressLine())
                                        .city(addr.getCity())
                                        .state(addr.getState())
                                        .zipCode(addr.getZipCode())
                                        .latitude(addr.getLatitude())
                                        .longitude(addr.getLongitude())
                                        .label(addr.getLabel())
                                        .isDefault(addr.isDefault())
                                        .build())
                                .collect(Collectors.toList()))
                .build();
    }

    @Override
    @Transactional
    public UserDto updateProfile(Long userId, UserDto userDto) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BadRequestException("User not found"));

        user.setFirstName(userDto.getFirstName());
        user.setLastName(userDto.getLastName());
        user.setPhone(userDto.getPhone());
        user.setDob(userDto.getDob());
        user.setGender(userDto.getGender());
        user.setProfilePictureUrl(userDto.getProfilePictureUrl());
        
        // Driver specific fields
        if (userDto.getVehicleType() != null) user.setVehicleType(userDto.getVehicleType());
        if (userDto.getVehicleNumber() != null) user.setVehicleNumber(userDto.getVehicleNumber());
        if (userDto.getLicenseNumber() != null) user.setLicenseNumber(userDto.getLicenseNumber());
        if (userDto.getAadhaarNumber() != null) user.setAadhaarNumber(userDto.getAadhaarNumber());
        if (userDto.getPanNumber() != null) user.setPanNumber(userDto.getPanNumber());
        
        // Bank specific fields
        if (userDto.getBankAccount() != null) user.setBankAccount(userDto.getBankAccount());
        if (userDto.getBankIfsc() != null) user.setBankIfsc(userDto.getBankIfsc());
        
        if (userDto.getAvailabilityStatus() != null) {
            user.setAvailabilityStatus(userDto.getAvailabilityStatus());
        }

        User savedUser = userRepository.save(user);
        return convertToDto(savedUser);
    }

    @Override
    @Transactional
    public void changePassword(Long userId, String oldPassword, String newPassword) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BadRequestException("User not found"));

        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new BadRequestException("Old password does not match");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    @Override
    @Transactional
    public void deleteAccount(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new BadRequestException("User not found");
        }
        userRepository.deleteById(userId);
    }
}
