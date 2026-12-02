
package com.tenpearls.contactmanagement.user.service;

import java.util.Optional;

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

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthService authService;

    private User user;

    @BeforeEach
    void setUp() {
        user = mock(User.class);
    }

    // Registration tests

    @Test
    void registerWithEmailShouldSucceed() {

        RegisterRequest request = new RegisterRequest();
        request.setEmail(" TEST@EXAMPLE.COM ");
        request.setPassword("Password123!");

        when(user.getId()).thenReturn(1L);
        when(user.getVersion()).thenReturn(0L);

        when(userRepository.existsByEmail("test@example.com"))
                .thenReturn(false);

        when(passwordEncoder.encode("Password123!"))
                .thenReturn("encoded-password");

        when(userRepository.saveAndFlush(any(User.class)))
                .thenReturn(user);

        when(jwtService.generateToken(1L, 0L))
                .thenReturn("test-token");

        AuthResponse response = authService.register(request);

        assertEquals(1L, response.getUserId());
        assertEquals("Registration successful", response.getMessage());
        assertEquals("test-token", response.getToken());

        ArgumentCaptor<User> captor =
                ArgumentCaptor.forClass(User.class);

        verify(userRepository).saveAndFlush(captor.capture());

        assertEquals("test@example.com", captor.getValue().getEmail());
        assertEquals("encoded-password", captor.getValue().getPasswordHash());

        verify(passwordEncoder).encode("Password123!");
    }

    @Test
    void registerWithPhoneShouldSucceed() {

        RegisterRequest request = new RegisterRequest();
        request.setPhone(" 03001234567 ");
        request.setPassword("Password123!");

        when(user.getId()).thenReturn(1L);
        when(user.getVersion()).thenReturn(0L);

        when(userRepository.existsByPhone("03001234567"))
                .thenReturn(false);

        when(passwordEncoder.encode("Password123!"))
                .thenReturn("encoded-password");

        when(userRepository.saveAndFlush(any(User.class)))
                .thenReturn(user);

        when(jwtService.generateToken(1L, 0L))
                .thenReturn("test-token");

        AuthResponse response = authService.register(request);

        assertEquals("Registration successful", response.getMessage());
        assertEquals("test-token", response.getToken());

        ArgumentCaptor<User> captor =
                ArgumentCaptor.forClass(User.class);

        verify(userRepository).saveAndFlush(captor.capture());

        assertEquals("03001234567", captor.getValue().getPhone());
    }

    @Test
    void registerWithDuplicateEmailShouldThrowException() {

        RegisterRequest request = new RegisterRequest();
        request.setEmail("test@example.com");
        request.setPassword("Password123!");

        when(userRepository.existsByEmail("test@example.com"))
                .thenReturn(true);

        assertThrows(
                DuplicateResourceException.class,
                () -> authService.register(request)
        );

        verify(userRepository, never()).saveAndFlush(any(User.class));
    }

    @Test
    void registerWithDuplicatePhoneShouldThrowException() {

        RegisterRequest request = new RegisterRequest();
        request.setPhone("03001234567");
        request.setPassword("Password123!");

        when(userRepository.existsByPhone("03001234567"))
                .thenReturn(true);

        assertThrows(
                DuplicateResourceException.class,
                () -> authService.register(request)
        );

        verify(userRepository, never()).saveAndFlush(any(User.class));
    }

    @Test
    void registerWithoutEmailAndPhoneShouldThrowException() {

        RegisterRequest request = new RegisterRequest();
        request.setPassword("Password123!");

        assertThrows(
                RequestValidationException.class,
                () -> authService.register(request)
        );

        verifyNoInteractions(userRepository);
    }

    @Test
    void registerWithShortPasswordShouldThrowException() {

        RegisterRequest request = new RegisterRequest();
        request.setEmail("test@example.com");
        request.setPassword("123");

        assertThrows(
                RequestValidationException.class,
                () -> authService.register(request)
        );

        verifyNoInteractions(userRepository);
    }

    // Login tests

    @Test
    void loginWithEmailShouldSucceed() {

        LoginRequest request = new LoginRequest();
        request.setEmail(" TEST@EXAMPLE.COM ");
        request.setPassword("Password123!");

        when(user.getId()).thenReturn(1L);
        when(user.getVersion()).thenReturn(0L);
        when(user.getPasswordHash()).thenReturn("encoded-password");

        when(userRepository.findByEmail("test@example.com"))
                .thenReturn(Optional.of(user));

        when(passwordEncoder.matches(
                "Password123!",
                "encoded-password"
        )).thenReturn(true);

        when(jwtService.generateToken(1L, 0L))
                .thenReturn("test-token");

        AuthResponse response = authService.login(request);

        assertEquals(1L, response.getUserId());
        assertEquals("Login successful", response.getMessage());
        assertEquals("test-token", response.getToken());

        verify(userRepository).findByEmail("test@example.com");
    }

    @Test
    void loginWithPhoneShouldSucceed() {

        LoginRequest request = new LoginRequest();
        request.setPhone("03001234567");
        request.setPassword("Password123!");

        when(user.getId()).thenReturn(1L);
        when(user.getVersion()).thenReturn(0L);
        when(user.getPasswordHash()).thenReturn("encoded-password");

        when(userRepository.findByPhone("03001234567"))
                .thenReturn(Optional.of(user));

        when(passwordEncoder.matches(
                "Password123!",
                "encoded-password"
        )).thenReturn(true);

        when(jwtService.generateToken(1L, 0L))
                .thenReturn("test-token");

        AuthResponse response = authService.login(request);

        assertEquals("Login successful", response.getMessage());

        verify(userRepository).findByPhone("03001234567");
    }

    @Test
    void loginWithUnknownEmailShouldThrowException() {

        LoginRequest request = new LoginRequest();
        request.setEmail("unknown@example.com");
        request.setPassword("Password123!");

        when(userRepository.findByEmail("unknown@example.com"))
                .thenReturn(Optional.empty());

        assertThrows(
                InvalidCredentialsException.class,
                () -> authService.login(request)
        );
    }

    @Test
    void loginWithIncorrectPasswordShouldThrowException() {

        LoginRequest request = new LoginRequest();
        request.setEmail("test@example.com");
        request.setPassword("WrongPassword123!");

        when(user.getPasswordHash()).thenReturn("encoded-password");

        when(userRepository.findByEmail("test@example.com"))
                .thenReturn(Optional.of(user));

        when(passwordEncoder.matches(
                "WrongPassword123!",
                "encoded-password"
        )).thenReturn(false);

        assertThrows(
                InvalidCredentialsException.class,
                () -> authService.login(request)
        );
    }

    @Test
    void loginWithBothEmailAndPhoneShouldThrowException() {

        LoginRequest request = new LoginRequest();
        request.setEmail("test@example.com");
        request.setPhone("03001234567");
        request.setPassword("Password123!");

        assertThrows(
                RequestValidationException.class,
                () -> authService.login(request)
        );

        verifyNoInteractions(userRepository);
    }

    @Test
    void loginWithoutEmailAndPhoneShouldThrowException() {

        LoginRequest request = new LoginRequest();
        request.setPassword("Password123!");

        assertThrows(
                RequestValidationException.class,
                () -> authService.login(request)
        );

        verifyNoInteractions(userRepository);
    }

    // Change password tests

    @Test
    void changePasswordShouldSucceed() {

        ChangePasswordRequest request = new ChangePasswordRequest();
        request.setCurrentPassword("OldPassword123!");
        request.setNewPassword("NewPassword123!");

        when(user.getId()).thenReturn(1L);
        when(user.getPasswordHash()).thenReturn("encoded-password");

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(user));

        when(passwordEncoder.matches(
                "OldPassword123!",
                "encoded-password"
        )).thenReturn(true);

        when(passwordEncoder.matches(
                "NewPassword123!",
                "encoded-password"
        )).thenReturn(false);

        when(passwordEncoder.encode("NewPassword123!"))
                .thenReturn("new-encoded-password");

        AuthResponse response =
                authService.changePassword(1L, request);

        assertEquals(1L, response.getUserId());
        assertEquals("Password changed successfully", response.getMessage());
        assertNull(response.getToken());

        verify(user).setPasswordHash("new-encoded-password");
        verify(userRepository).saveAndFlush(user);
    }

    @Test
    void changePasswordWithIncorrectCurrentPasswordShouldThrowException() {

        ChangePasswordRequest request = new ChangePasswordRequest();
        request.setCurrentPassword("WrongPassword123!");
        request.setNewPassword("NewPassword123!");

        when(user.getPasswordHash()).thenReturn("encoded-password");

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(user));

        when(passwordEncoder.matches(
                "WrongPassword123!",
                "encoded-password"
        )).thenReturn(false);

        assertThrows(
                IncorrectCurrentPasswordException.class,
                () -> authService.changePassword(1L, request)
        );

        verify(userRepository, never()).saveAndFlush(any(User.class));
    }

    @Test
    void changePasswordWithSamePasswordShouldThrowException() {

        ChangePasswordRequest request = new ChangePasswordRequest();
        request.setCurrentPassword("OldPassword123!");
        request.setNewPassword("OldPassword123!");

        when(user.getPasswordHash()).thenReturn("encoded-password");

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(user));

        when(passwordEncoder.matches(
                "OldPassword123!",
                "encoded-password"
        )).thenReturn(true);

        assertThrows(
                RequestValidationException.class,
                () -> authService.changePassword(1L, request)
        );

        verify(userRepository, never()).saveAndFlush(any(User.class));
    }

    @Test
    void changePasswordForUnknownUserShouldThrowException() {

        ChangePasswordRequest request = new ChangePasswordRequest();
        request.setCurrentPassword("OldPassword123!");
        request.setNewPassword("NewPassword123!");

        when(userRepository.findById(1L))
                .thenReturn(Optional.empty());

        assertThrows(
                InvalidCredentialsException.class,
                () -> authService.changePassword(1L, request)
        );

        verify(userRepository, never()).saveAndFlush(any(User.class));
    }

    @Test
    void changePasswordWithInvalidUserIdShouldThrowException() {

        ChangePasswordRequest request = new ChangePasswordRequest();
        request.setCurrentPassword("OldPassword123!");
        request.setNewPassword("NewPassword123!");

        assertThrows(
                RequestValidationException.class,
                () -> authService.changePassword(0L, request)
        );

        verifyNoInteractions(userRepository);
    }
}
