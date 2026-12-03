
package com.tenpearls.contactmanagement.security;

import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    private static final String VERSION_CLAIM = "ver";

    private final SecretKey signingKey;
    private final long expirationTime;

    public JwtService(
            @Value("${jwt.secret}") String secret,
            @Value("${jwt.expiration:86400000}") long expirationTime) {

        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException(
                    "JWT secret must be configured."
            );
        }

        if (expirationTime <= 0) {
            throw new IllegalStateException(
                    "JWT expiration must be greater than zero."
            );
        }

        try {
            byte[] keyBytes = Decoders.BASE64.decode(secret);

            if (keyBytes.length < 32) {
                throw new IllegalStateException(
                        "JWT secret must contain at least 32 decoded bytes."
                );
            }

            this.signingKey = Keys.hmacShaKeyFor(keyBytes);

        } catch (RuntimeException exception) {
            throw new IllegalStateException(
                    "JWT secret must be a valid Base64-encoded key of at least 32 bytes.",
                    exception
            );
        }

        this.expirationTime = expirationTime;
    }

    // Generate a signed JWT containing the user's database version.
    public String generateToken(Long userId, Long version) {

        if (userId == null || userId <= 0) {
            throw new IllegalArgumentException(
                    "A valid user ID is required to generate a JWT."
            );
        }

        if (version == null || version < 0) {
            throw new IllegalArgumentException(
                    "A valid user version is required to generate a JWT."
            );
        }

        Date issuedAt = new Date();

        Date expiration = new Date(
                Math.addExact(issuedAt.getTime(), expirationTime)
        );

        return Jwts.builder()
                .subject(userId.toString())
                .claim(VERSION_CLAIM, version)
                .issuedAt(issuedAt)
                .expiration(expiration)
                .signWith(signingKey)
                .compact();
    }

    // Parse and verify the JWT signature and expiration.
    private Claims extractClaims(String token) {

        if (token == null || token.isBlank()) {
            throw new IllegalArgumentException(
                    "JWT token must not be empty."
            );
        }

        return Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    // Extract the user ID from a signed JWT.
    public Long extractUserId(String token) {

        Claims claims = extractClaims(token);

        try {
            Long userId = Long.parseLong(claims.getSubject());

            if (userId <= 0) {
                throw new IllegalArgumentException(
                        "JWT contains an invalid user ID."
                );
            }

            return userId;

        } catch (NumberFormatException exception) {
            throw new IllegalArgumentException(
                    "JWT contains an invalid user ID.",
                    exception
            );
        }
    }

    // Extract the user's version from a signed JWT.
    public Long extractVersion(String token) {

        Claims claims = extractClaims(token);

        Object versionClaim = claims.get(VERSION_CLAIM);

        if (!(versionClaim instanceof Number number)) {
            throw new IllegalArgumentException(
                    "JWT contains an invalid or missing user version."
            );
        }

        long version = number.longValue();

        if (version < 0 || number.doubleValue() != version) {
            throw new IllegalArgumentException(
                    "JWT contains an invalid user version."
            );
        }

        return version;
    }

    // Validate token signature, expiration, user identity, and version.
    public boolean isTokenValid(
            String token,
            Long userId,
            Long currentVersion) {

        if (userId == null || userId <= 0
                || currentVersion == null || currentVersion < 0) {
            return false;
        }

        try {
            return extractUserId(token).equals(userId)
                    && extractVersion(token).equals(currentVersion);

        } catch (JwtException | IllegalArgumentException exception) {
            return false;
        }
    }
}
