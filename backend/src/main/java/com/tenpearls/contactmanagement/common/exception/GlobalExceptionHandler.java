package com.tenpearls.contactmanagement.common.exception;

import java.sql.SQLException;
import java.util.LinkedHashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger logger =
            LoggerFactory.getLogger(GlobalExceptionHandler.class);

    // Invalid login credentials or unavailable user.
    @ExceptionHandler(InvalidCredentialsException.class)
    public ResponseEntity<Map<String, Object>> handleInvalidCredentials(
            InvalidCredentialsException exception) {

        return createErrorResponse(
                HttpStatus.UNAUTHORIZED,
                exception.getMessage()
        );
    }

    // Incorrect current password.
    @ExceptionHandler(IncorrectCurrentPasswordException.class)
    public ResponseEntity<Map<String, Object>> handleIncorrectCurrentPassword(
            IncorrectCurrentPasswordException exception) {

        return createErrorResponse(
                HttpStatus.UNAUTHORIZED,
                exception.getMessage()
        );
    }

    // Duplicate email or phone number.
    @ExceptionHandler(DuplicateResourceException.class)
    public ResponseEntity<Map<String, Object>> handleDuplicateResource(
            DuplicateResourceException exception) {

        return createErrorResponse(
                HttpStatus.CONFLICT,
                "Email or phone number is already registered"
        );
    }

    // Concurrent updates to the same database record.
    @ExceptionHandler(ObjectOptimisticLockingFailureException.class)
    public ResponseEntity<Map<String, Object>> handleOptimisticLockingFailure(
            ObjectOptimisticLockingFailureException exception) {

        return createErrorResponse(
                HttpStatus.CONFLICT,
                "This record was updated by another request. Please try again."
        );
    }

    // DTO validation errors.
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationErrors(
            MethodArgumentNotValidException exception) {

        Map<String, String> errors = new LinkedHashMap<>();

        exception.getBindingResult().getFieldErrors().forEach(error ->
                errors.putIfAbsent(
                        error.getField(),
                        error.getDefaultMessage()
                )
        );

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", HttpStatus.BAD_REQUEST.value());
        body.put("message", "Validation failed");
        body.put("errors", errors);

        return ResponseEntity.badRequest().body(body);
    }

    // Invalid JSON or a request body that cannot be parsed.
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> handleUnreadableMessage(
            HttpMessageNotReadableException exception) {

        return createErrorResponse(
                HttpStatus.BAD_REQUEST,
                "Request body is missing or contains invalid JSON"
        );
    }

    // Validation errors raised by service rules.
    @ExceptionHandler(RequestValidationException.class)
    public ResponseEntity<Map<String, Object>> handleRequestValidation(
            RequestValidationException exception) {

        return createErrorResponse(
                HttpStatus.BAD_REQUEST,
                exception.getMessage()
        );
    }

    // Database uniqueness and other integrity violations.
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> handleDataIntegrityViolation(
            DataIntegrityViolationException exception) {

        if (isDuplicateKeyViolation(exception)) {
            return createErrorResponse(
                    HttpStatus.CONFLICT,
                    "Email or phone number is already registered"
            );
        }

        logger.error("A database integrity error occurred", exception);

        return createErrorResponse(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "A database error occurred"
        );
    }

    // Other database access failures.
    @ExceptionHandler(DataAccessException.class)
    public ResponseEntity<Map<String, Object>> handleDataAccessException(
            DataAccessException exception) {

        logger.error("A database access error occurred", exception);

        return createErrorResponse(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "A database error occurred"
        );
    }

    // Unexpected application errors.
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleUnexpectedException(
            Exception exception) {

        logger.error("An unexpected application error occurred", exception);

        return createErrorResponse(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "An unexpected error occurred"
        );
    }

    // Check SQL Server duplicate key error codes.
    private boolean isDuplicateKeyViolation(Throwable exception) {

        Throwable current = exception;

        while (current != null) {
            if (current instanceof SQLException sqlException) {
                int errorCode = sqlException.getErrorCode();

                if (errorCode == 2601 || errorCode == 2627) {
                    return true;
                }
            }

            current = current.getCause();
        }

        return false;
    }

    // Build a consistent error response.
    private ResponseEntity<Map<String, Object>> createErrorResponse(
            HttpStatus status,
            String message) {

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", status.value());
        body.put("message", message);

        return ResponseEntity.status(status).body(body);
    }
}