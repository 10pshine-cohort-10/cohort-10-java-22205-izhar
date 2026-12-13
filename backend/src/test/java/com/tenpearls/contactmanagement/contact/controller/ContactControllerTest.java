
package com.tenpearls.contactmanagement.contact.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;

import java.util.Optional;
import java.util.List;

import com.tenpearls.contactmanagement.contact.dto.ContactRequest;
import com.tenpearls.contactmanagement.contact.dto.ContactResponse;
import com.tenpearls.contactmanagement.contact.service.ContactService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;

@ExtendWith(MockitoExtension.class)
class ContactControllerTest {

    @Mock
    private ContactService contactService;

    @Mock
    private UserDetails userDetails;

    @InjectMocks
    private ContactController contactController;

    @BeforeEach
    void setUp() {
        when(userDetails.getUsername()).thenReturn("1");
    }

    @Test
    void createContactShouldReturnCreatedStatus() {
        ContactRequest request = createRequest();

        ContactResponse response = new ContactResponse(
                10L, "Jane", "Doe", "Developer",
                List.of(), List.of(), null, null);

        when(contactService.createContact(1L, request)).thenReturn(response);

        ResponseEntity<ContactResponse> result =
                contactController.createContact(userDetails, request);

        assertEquals(HttpStatus.CREATED, result.getStatusCode());
        assertEquals(10L, result.getBody().getId());
        verify(contactService).createContact(1L, request);
    }

    @Test
    void getContactsShouldReturnOkStatus() {
        PageRequest pageable = PageRequest.of(0, 10);

        when(contactService.getContacts(1L, null, pageable))
                .thenReturn(Page.empty(pageable));

        ResponseEntity<?> result =
                contactController.getContacts(userDetails, null, pageable);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(contactService).getContacts(1L, null, pageable);
    }

    @Test
    void getContactByIdShouldReturnOkWhenContactExists() {
        ContactResponse response = new ContactResponse(
                10L, "Jane", "Doe", "Developer",
                List.of(), List.of(), null, null);

        when(contactService.getContactById(1L, 10L))
                .thenReturn(Optional.of(response));

        ResponseEntity<ContactResponse> result =
                contactController.getContactById(userDetails, 10L);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertEquals(10L, result.getBody().getId());
    }

    @Test
    void getContactByIdShouldReturnNotFoundWhenContactIsMissing() {
        when(contactService.getContactById(1L, 10L))
                .thenReturn(Optional.empty());

        ResponseEntity<ContactResponse> result =
                contactController.getContactById(userDetails, 10L);

        assertEquals(HttpStatus.NOT_FOUND, result.getStatusCode());
    }

    @Test
    void updateContactShouldReturnOkWhenContactExists() {
        ContactRequest request = createRequest();

        ContactResponse response = new ContactResponse(
                10L, "Jane", "Doe", "Developer",
                List.of(), List.of(), null, null);

        when(contactService.updateContact(1L, 10L, request))
                .thenReturn(Optional.of(response));

        ResponseEntity<ContactResponse> result =
                contactController.updateContact(userDetails, 10L, request);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(contactService).updateContact(1L, 10L, request);
    }

    @Test
    void updateContactShouldReturnNotFoundWhenContactIsMissing() {
        ContactRequest request = createRequest();

        when(contactService.updateContact(1L, 10L, request))
                .thenReturn(Optional.empty());

        ResponseEntity<ContactResponse> result =
                contactController.updateContact(userDetails, 10L, request);

        assertEquals(HttpStatus.NOT_FOUND, result.getStatusCode());
    }

    @Test
    void deleteContactShouldReturnNoContentWhenSuccessful() {
        when(contactService.deleteContact(1L, 10L)).thenReturn(true);

        ResponseEntity<Void> result =
                contactController.deleteContact(userDetails, 10L);

        assertEquals(HttpStatus.NO_CONTENT, result.getStatusCode());
    }

    @Test
    void deleteContactShouldReturnNotFoundWhenContactIsMissing() {
        when(contactService.deleteContact(1L, 10L)).thenReturn(false);

        ResponseEntity<Void> result =
                contactController.deleteContact(userDetails, 10L);

        assertEquals(HttpStatus.NOT_FOUND, result.getStatusCode());
    }

    private ContactRequest createRequest() {
        ContactRequest request = new ContactRequest();
        request.setFirstName("Jane");
        request.setLastName("Doe");
        request.setTitle("Developer");
        return request;
    }
}
