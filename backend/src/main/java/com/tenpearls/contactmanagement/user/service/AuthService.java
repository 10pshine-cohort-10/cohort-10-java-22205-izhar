
package com.tenpearls.contactmanagement.user.service;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

import com.tenpearls.contactmanagement.common.exception.DuplicateResourceException;
import com.tenpearls.contactmanagement.common.exception.IncorrectCurrentPasswordException;
import com.tenpearls.contactmanagement.common.exception.InvalidCredentialsException;
import com.tenpearls.contactmanagement.common.exception.RequestValidationException;
import com.tenpearls.contactmanagement.security.JwtService;
import com.tenpearls.contactmanagement.user.dto.AuthResponse;
import com.tenpearls.contactmanagement.user.dto.ChangePasswordRequest;
import com.tenpearls.contactmanagement.user.dto.LoginRequest;
import com.tenpearls.contactmanagement.user.dto.RegisterRequest;
import com.tenpearls.contactmanagement.user.entity.User;
import com.tenpearls.contactmanagement.user.repository.UserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private static final int MIN_PASSWORD_LENGTH = 8;
    private static final int MAX_BCRYPT_PASSWORD_BYTES = 72;

    private static final String DUPLICATE_IDENTIFIER_MESSAGE =
            "Email or phone number is already registered";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // Register a new user using an email address, phone number, or both.
    @Transactional
    public AuthResponse register(RegisterRequest request) {

        if (request == null) {
            throw new RequestValidationException(
                    "Registration details are required"
            );
        }

        String email = normalizeEmail(request.getEmail());
        String phone = normalizePhone(request.getPhone());

        if (email == null && phone == null) {
            throw new RequestValidationException(
                    "Email or phone is required"
            );
        }

        validatePassword(
                request.getPassword(),
                "Password",
                MIN_PASSWORD_LENGTH
        );

        if ((email != null && userRepository.existsByEmail(email))
                || (phone != null && userRepository.existsByPhone(phone))) {

            throw new DuplicateResourceException(
                    DUPLICATE_IDENTIFIER_MESSAGE
            );
        }

        User user = new User();
        user.setEmail(email);
        user.setPhone(phone);
        user.setPasswordHash(
                passwordEncoder.encode(request.getPassword())
        );

        // Flush to ensure the generated ID and version are available.
        User savedUser = userRepository.saveAndFlush(user);

        String token = jwtService.generateToken(
                savedUser.getId(),
                savedUser.getVersion()
        );

        return new AuthResponse(
                savedUser.getId(),
                "Registration successful",
                token
        );
    }

    // Authenticate a user using either email or phone.
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {

        if (request == null) {
            throw new RequestValidationException(
                    "Login details are required"
            );
        }

        String email = normalizeEmail(request.getEmail());
        String phone = normalizePhone(request.getPhone());

        if ((email == null && phone == null)
                || (email != null && phone != null)) {

            throw new RequestValidationException(
                    "Provide either email or phone to login"
            );
        }

        validatePassword(request.getPassword(), "Password", 1);

        User user;

        if (email != null) {
            user = userRepository.findByEmail(email)
                    .orElseThrow(() ->
                            new InvalidCredentialsException(
                                    "Invalid email/phone or password"
                            )
                    );
        } else {
            user = userRepository.findByPhone(phone)
                    .orElseThrow(() ->
                            new InvalidCredentialsException(
                                    "Invalid email/phone or password"
                            )
                    );
        }

        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPasswordHash())) {

            throw new InvalidCredentialsException(
                    "Invalid email/phone or password"
            );
        }

        String token = jwtService.generateToken(
                user.getId(),
                user.getVersion()
        );

        return new AuthResponse(
                user.getId(),
                "Login successful",
                token
        );
    }

    // Change the password of the authenticated user.
    @Transactional
    public AuthResponse changePassword(
            Long userId,
            ChangePasswordRequest request) {

        if (userId == null || userId <= 0 || request == null) {
            throw new RequestValidationException(
                    "User ID and password details are required"
            );
        }

        validatePassword(
                request.getCurrentPassword(),
                "Current password",
                1
        );

        validatePassword(
                request.getNewPassword(),
                "New password",
                MIN_PASSWORD_LENGTH
        );

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new InvalidCredentialsException("User not found")
                );

        if (!passwordEncoder.matches(
                request.getCurrentPassword(),
                user.getPasswordHash())) {

            throw new IncorrectCurrentPasswordException(
                    "Current password is incorrect"
            );
        }

        if (passwordEncoder.matches(
                request.getNewPassword(),
                user.getPasswordHash())) {

            throw new RequestValidationException(
                    "New password must be different from current password"
            );
        }

        user.setPasswordHash(
                passwordEncoder.encode(request.getNewPassword())
        );

        // Flush triggers the optimistic-lock version check immediately.
        userRepository.saveAndFlush(user);

        return new AuthResponse(
                user.getId(),
                "Password changed successfully",
                null
        );
    }

    // Validate required password fields and BCrypt's byte-length limit.
    private void validatePassword(
            String password,
            String fieldName,
            int minimumLength) {

        if (password == null || password.isBlank()) {
            throw new RequestValidationException(
                    fieldName + " is required"
            );
        }

        if (password.length() < minimumLength) {
            throw new RequestValidationException(
                    fieldName + " must contain at least "
                            + minimumLength + " characters"
            );
        }

        int passwordBytes =
                password.getBytes(StandardCharsets.UTF_8).length;

        if (passwordBytes > MAX_BCRYPT_PASSWORD_BYTES) {
            throw new RequestValidationException(
                    fieldName + " must not exceed 72 UTF-8 bytes"
            );
        }
    }

    // Normalize email addresses for consistent lookup.
    private String normalizeEmail(String email) {

        if (email == null || email.isBlank()) {
            return null;
        }

        return email.trim().toLowerCase(Locale.ROOT);
    }

    // Remove surrounding whitespace from phone numbers.
    private String normalizePhone(String phone) {

        if (phone == null || phone.isBlank()) {
            return null;
        }

        return phone.trim();
    }
}
