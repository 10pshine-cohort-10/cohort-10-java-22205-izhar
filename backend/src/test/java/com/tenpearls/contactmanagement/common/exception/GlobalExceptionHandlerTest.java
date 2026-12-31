package com.tenpearls.contactmanagement.common.exception;

import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.assertEquals;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler =
            new GlobalExceptionHandler();

    @Test
    void incorrectCurrentPasswordShouldReturnBadRequest() {

        IncorrectCurrentPasswordException exception =
                new IncorrectCurrentPasswordException(
                        "Current password is incorrect"
                );

        ResponseEntity<Map<String, Object>> response =
                handler.handleIncorrectCurrentPassword(exception);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals(400, response.getBody().get("status"));
        assertEquals(
                "Current password is incorrect",
                response.getBody().get("message")
        );
    }

    @Test
    void invalidCredentialsShouldRemainUnauthorized() {

        InvalidCredentialsException exception =
                new InvalidCredentialsException("Invalid credentials");

        ResponseEntity<Map<String, Object>> response =
                handler.handleInvalidCredentials(exception);

        assertEquals(HttpStatus.UNAUTHORIZED, response.getStatusCode());
        assertEquals(401, response.getBody().get("status"));
    }
}
