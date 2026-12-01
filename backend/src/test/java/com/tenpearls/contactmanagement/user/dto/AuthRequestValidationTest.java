
package com.tenpearls.contactmanagement.user.dto;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Set;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

class AuthRequestValidationTest {

    private static ValidatorFactory validatorFactory;
    private static Validator validator;

    @BeforeAll
    static void setUp() {
        validatorFactory = Validation.buildDefaultValidatorFactory();
        validator = validatorFactory.getValidator();
    }

    @AfterAll
    static void tearDown() {
        validatorFactory.close();
    }

    @Test
    void registrationShouldAcceptEmailWithSurroundingSpaces() {
        RegisterRequest request = new RegisterRequest();
        request.setEmail("  TEST@example.com  ");
        request.setPassword("Password123");

        assertEquals("TEST@example.com", request.getEmail());
        assertTrue(validator.validate(request).isEmpty());
    }

    @Test
    void registrationShouldAllowPhoneWithoutEmail() {
        RegisterRequest request = new RegisterRequest();
        request.setEmail("   ");
        request.setPhone("03001234567");
        request.setPassword("Password123");

        assertNull(request.getEmail());
        assertTrue(validator.validate(request).isEmpty());
    }

    @Test
    void registrationShouldRejectInvalidEmail() {
        RegisterRequest request = new RegisterRequest();
        request.setEmail("invalid-email");
        request.setPassword("Password123");

        Set<ConstraintViolation<RegisterRequest>> violations =
                validator.validate(request);

        assertFalse(violations.isEmpty());
        assertEquals("email", violations.iterator().next()
                .getPropertyPath().toString());
    }

    @Test
    void loginShouldAcceptEmailWithSurroundingSpaces() {
        LoginRequest request = new LoginRequest();
        request.setEmail("  TEST@example.com  ");
        request.setPassword("Password123");

        assertEquals("TEST@example.com", request.getEmail());
        assertTrue(validator.validate(request).isEmpty());
    }

    @Test
    void loginShouldRejectInvalidEmail() {
        LoginRequest request = new LoginRequest();
        request.setEmail("invalid-email");
        request.setPassword("Password123");

        Set<ConstraintViolation<LoginRequest>> violations =
                validator.validate(request);

        assertFalse(violations.isEmpty());
        assertEquals("email", violations.iterator().next()
                .getPropertyPath().toString());
    }
}
