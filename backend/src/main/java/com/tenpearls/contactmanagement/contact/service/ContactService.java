
package com.tenpearls.contactmanagement.contact.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import com.tenpearls.contactmanagement.contact.dto.ContactEmailRequest;
import com.tenpearls.contactmanagement.contact.dto.ContactEmailResponse;
import com.tenpearls.contactmanagement.contact.dto.ContactPhoneRequest;
import com.tenpearls.contactmanagement.contact.dto.ContactPhoneResponse;
import com.tenpearls.contactmanagement.contact.dto.ContactRequest;
import com.tenpearls.contactmanagement.contact.dto.ContactResponse;
import com.tenpearls.contactmanagement.contact.dto.ContactSummaryResponse;
import com.tenpearls.contactmanagement.contact.entity.Contact;
import com.tenpearls.contactmanagement.contact.entity.ContactEmail;
import com.tenpearls.contactmanagement.contact.entity.ContactPhone;
import com.tenpearls.contactmanagement.contact.repository.ContactRepository;
import com.tenpearls.contactmanagement.user.entity.User;
import com.tenpearls.contactmanagement.user.repository.UserRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ContactService {

    private static final Logger logger =
            LoggerFactory.getLogger(ContactService.class);

    private final ContactRepository contactRepository;
    private final UserRepository userRepository;

    public ContactService(
            ContactRepository contactRepository,
            UserRepository userRepository) {
        this.contactRepository = contactRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ContactResponse createContact(Long userId, ContactRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalStateException("Authenticated user was not found"));

        Contact contact = new Contact();
        contact.setUser(user);
        updateContactFields(contact, request);

        Contact savedContact = contactRepository.save(contact);

        logger.info("Contact created successfully for user ID: {}", userId);

        return toContactResponse(savedContact);
    }

    @Transactional(readOnly = true)
    public Page<ContactSummaryResponse> getContacts(
            Long userId, String search, Pageable pageable) {

        Page<Contact> contacts;

        if (search == null || search.isBlank()) {
            contacts = contactRepository.findAllByUser_Id(userId, pageable);
        } else {
            contacts = contactRepository.searchByName(
                    userId, search.trim(), pageable);
        }

        return contacts.map(this::toContactSummaryResponse);
    }

    @Transactional(readOnly = true)
    public Optional<ContactResponse> getContactById(Long userId, Long contactId) {
        return contactRepository.findByIdAndUser_Id(contactId, userId)
                .map(this::toContactResponse);
    }

    @Transactional
    public Optional<ContactResponse> updateContact(
            Long userId, Long contactId, ContactRequest request) {

        return contactRepository.findByIdAndUser_Id(contactId, userId)
                .map(contact -> {
                    updateContactFields(contact, request);

                    Contact updatedContact =
                            contactRepository.saveAndFlush(contact);

                    logger.info(
                            "Contact updated successfully. Contact ID: {}, User ID: {}",
                            contactId, userId);

                    return toContactResponse(updatedContact);
                });
    }

    @Transactional
    public boolean deleteContact(Long userId, Long contactId) {
        Optional<Contact> contact =
                contactRepository.findByIdAndUser_Id(contactId, userId);

        if (contact.isEmpty()) {
            return false;
        }

        contactRepository.delete(contact.get());

        logger.info(
                "Contact deleted successfully. Contact ID: {}, User ID: {}",
                contactId, userId);

        return true;
    }

    private void updateContactFields(Contact contact, ContactRequest request) {
        contact.setFirstName(request.getFirstName().trim());
        contact.setLastName(request.getLastName().trim());

        String title = request.getTitle();
        contact.setTitle(title == null || title.isBlank() ? null : title.trim());

        new ArrayList<>(contact.getEmails()).forEach(contact::removeEmail);
        new ArrayList<>(contact.getPhones()).forEach(contact::removePhone);

        if (request.getEmails() != null) {
            for (ContactEmailRequest emailRequest : request.getEmails()) {
                contact.addEmail(new ContactEmail(
                        emailRequest.getEmailAddress().trim(),
                        emailRequest.getLabel().trim()));
            }
        }

        if (request.getPhones() != null) {
            for (ContactPhoneRequest phoneRequest : request.getPhones()) {
                contact.addPhone(new ContactPhone(
                        phoneRequest.getPhoneNumber().trim(),
                        phoneRequest.getLabel().trim()));
            }
        }
    }

    private ContactResponse toContactResponse(Contact contact) {
        List<ContactEmailResponse> emails = contact.getEmails()
                .stream()
                .map(email -> new ContactEmailResponse(
                        email.getId(),
                        email.getEmailAddress(),
                        email.getLabel()))
                .toList();

        List<ContactPhoneResponse> phones = contact.getPhones()
                .stream()
                .map(phone -> new ContactPhoneResponse(
                        phone.getId(),
                        phone.getPhoneNumber(),
                        phone.getLabel()))
                .toList();

        return new ContactResponse(
                contact.getId(),
                contact.getFirstName(),
                contact.getLastName(),
                contact.getTitle(),
                emails,
                phones,
                contact.getCreatedAt(),
                contact.getUpdatedAt());
    }

    private ContactSummaryResponse toContactSummaryResponse(Contact contact) {
        return new ContactSummaryResponse(
                contact.getId(),
                contact.getFirstName(),
                contact.getLastName(),
                contact.getTitle());
    }
}
