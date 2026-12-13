
package com.tenpearls.contactmanagement.contact.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

import com.tenpearls.contactmanagement.contact.dto.ContactEmailRequest;
import com.tenpearls.contactmanagement.contact.dto.ContactPhoneRequest;
import com.tenpearls.contactmanagement.contact.dto.ContactRequest;
import com.tenpearls.contactmanagement.contact.dto.ContactResponse;
import com.tenpearls.contactmanagement.contact.entity.Contact;
import com.tenpearls.contactmanagement.contact.entity.ContactEmail;
import com.tenpearls.contactmanagement.contact.repository.ContactRepository;
import com.tenpearls.contactmanagement.user.entity.User;
import com.tenpearls.contactmanagement.user.repository.UserRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

@ExtendWith(MockitoExtension.class)
class ContactServiceTest {

    @Mock
    private ContactRepository contactRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ContactService contactService;

    private User user;
    private Contact contact;

    @BeforeEach
    void setUp() {
        user = mock(User.class);
        contact = new Contact();
        contact.setUser(user);
        contact.setFirstName("John");
        contact.setLastName("Smith");
        contact.setTitle("Developer");
    }

    @Test
    void createContactShouldSucceed() {
        ContactRequest request = createRequest("Jane", "Doe");

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(contactRepository.save(any(Contact.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        ContactResponse response = contactService.createContact(1L, request);

        assertEquals("Jane", response.getFirstName());
        assertEquals("Doe", response.getLastName());

        ArgumentCaptor<Contact> captor = ArgumentCaptor.forClass(Contact.class);
        verify(contactRepository).save(captor.capture());
        assertEquals(user, captor.getValue().getUser());
        assertEquals("Jane", captor.getValue().getFirstName());
    }

    @Test
    void createContactShouldAddEmailsAndPhones() {
        ContactRequest request = createRequest("Jane", "Doe");

        ContactEmailRequest email = new ContactEmailRequest();
        email.setEmailAddress("jane@example.com");
        email.setLabel("Work");
        request.setEmails(List.of(email));

        ContactPhoneRequest phone = new ContactPhoneRequest();
        phone.setPhoneNumber("03001234567");
        phone.setLabel("Mobile");
        request.setPhones(List.of(phone));

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(contactRepository.save(any(Contact.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        ContactResponse response = contactService.createContact(1L, request);

        assertEquals("jane@example.com",
                response.getEmails().get(0).getEmailAddress());
        assertEquals("03001234567",
                response.getPhones().get(0).getPhoneNumber());
    }

    @Test
    void createContactForUnknownUserShouldThrowException() {
        when(userRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(IllegalStateException.class,
                () -> contactService.createContact(1L, createRequest("Jane", "Doe")));

        verifyNoInteractions(contactRepository);
    }

    @Test
    void getContactsWithoutSearchShouldReturnUserContacts() {
        PageRequest pageable = PageRequest.of(0, 10);
        Page<Contact> contactPage = new PageImpl<>(List.of(contact), pageable, 1);

        when(contactRepository.findAllByUser_Id(1L, pageable))
                .thenReturn(contactPage);

        Page<?> result = contactService.getContacts(1L, null, pageable);

        assertEquals(1, result.getTotalElements());
        verify(contactRepository).findAllByUser_Id(1L, pageable);
        verify(contactRepository, never()).searchByName(anyLong(), anyString(), any());
    }

    @Test
    void getContactsWithSearchShouldSearchByName() {
        PageRequest pageable = PageRequest.of(0, 10);
        Page<Contact> contactPage = new PageImpl<>(List.of(contact), pageable, 1);

        when(contactRepository.searchByName(1L, "john", pageable))
                .thenReturn(contactPage);

        Page<?> result = contactService.getContacts(1L, " john ", pageable);

        assertEquals(1, result.getTotalElements());
        verify(contactRepository).searchByName(1L, "john", pageable);
    }

    @Test
    void getContactByIdShouldReturnContactForOwner() {
        when(contactRepository.findByIdAndUser_Id(10L, 1L))
                .thenReturn(Optional.of(contact));

        Optional<ContactResponse> result = contactService.getContactById(1L, 10L);

        assertTrue(result.isPresent());
        assertEquals("John", result.get().getFirstName());
    }

    @Test
    void getContactByIdShouldReturnEmptyForAnotherOwner() {
        when(contactRepository.findByIdAndUser_Id(10L, 2L))
                .thenReturn(Optional.empty());

        Optional<ContactResponse> result = contactService.getContactById(2L, 10L);

        assertTrue(result.isEmpty());
    }

    @Test
    void updateContactShouldReplaceContactDetailsAndCollections() {
        ContactRequest request = createRequest("Updated", "Name");

        ContactEmailRequest email = new ContactEmailRequest();
        email.setEmailAddress("updated@example.com");
        email.setLabel("Personal");
        request.setEmails(List.of(email));

        contact.addEmail(new ContactEmail("old@example.com", "Work"));

        when(contactRepository.findByIdAndUser_Id(10L, 1L))
                .thenReturn(Optional.of(contact));
        when(contactRepository.saveAndFlush(any(Contact.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Optional<ContactResponse> result =
                contactService.updateContact(1L, 10L, request);

        assertTrue(result.isPresent());
        assertEquals("Updated", result.get().getFirstName());
        assertEquals("Name", result.get().getLastName());
        assertEquals(1, result.get().getEmails().size());
        assertEquals("updated@example.com",
                result.get().getEmails().get(0).getEmailAddress());

        verify(contactRepository).saveAndFlush(contact);
        verify(contactRepository, never()).save(any(Contact.class));
    }

    @Test
    void updateContactShouldReturnEmptyWhenContactDoesNotBelongToUser() {
        when(contactRepository.findByIdAndUser_Id(10L, 2L))
                .thenReturn(Optional.empty());

        Optional<ContactResponse> result =
                contactService.updateContact(2L, 10L, createRequest("Jane", "Doe"));

        assertTrue(result.isEmpty());
        verify(contactRepository, never()).saveAndFlush(any(Contact.class));
    }

    @Test
    void deleteContactShouldSucceedForOwner() {
        when(contactRepository.findByIdAndUser_Id(10L, 1L))
                .thenReturn(Optional.of(contact));

        assertTrue(contactService.deleteContact(1L, 10L));
        verify(contactRepository).delete(contact);
    }

    @Test
    void deleteContactShouldFailWhenContactDoesNotBelongToUser() {
        when(contactRepository.findByIdAndUser_Id(10L, 2L))
                .thenReturn(Optional.empty());

        assertFalse(contactService.deleteContact(2L, 10L));
        verify(contactRepository, never()).delete(any(Contact.class));
    }

    private ContactRequest createRequest(String firstName, String lastName) {
        ContactRequest request = new ContactRequest();
        request.setFirstName(firstName);
        request.setLastName(lastName);
        request.setTitle("Developer");
        return request;
    }
}
