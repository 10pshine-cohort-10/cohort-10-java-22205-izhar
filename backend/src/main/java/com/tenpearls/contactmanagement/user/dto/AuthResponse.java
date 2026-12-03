
package com.tenpearls.contactmanagement.user.dto;

public class AuthResponse {

    private Long userId;
    private String message;
    private String token;

    public AuthResponse() {
    }

    public AuthResponse(Long userId, String message, String token) {
        this.userId = userId;
        this.message = message;
        this.token = token;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }
}
