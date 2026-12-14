
package com.tenpearls.contactmanagement.contact.dto;

import static org.junit.jupiter.api.Assertions.*;

import java.util.Arrays;
import java.util.List;
import java.util.Set;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

class ContactRequestValidationTest {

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
    void contactRequestShouldRejectBlankFirstName() {
        ContactRequest request = new ContactRequest();
        request.setFirstName(" ");
        request.setLastName("Smith");

        Set<ConstraintViolation<ContactRequest>> violations =
                validator.validate(request);

        assertTrue(violations.stream().anyMatch(
                violation -> violation.getPropertyPath()
                        .toString().equals("firstName")));
    }

    @Test
    void contactRequestShouldRejectInvalidNestedEmail() {
        ContactRequest request = createValidRequest();

        ContactEmailRequest email = new ContactEmailRequest();
        email.setEmailAddress("invalid-email");
        email.setLabel("Work");

        request.setEmails(List.of(email));

        Set<ConstraintViolation<ContactRequest>> violations =
                validator.validate(request);

        assertTrue(violations.stream().anyMatch(
                violation -> violation.getPropertyPath()
                        .toString().equals("emails[0].emailAddress")));
    }

    @Test
    void contactRequestShouldRejectNullEmailElement() {
        ContactRequest request = createValidRequest();
        request.setEmails(Arrays.asList((ContactEmailRequest) null));

        Set<ConstraintViolation<ContactRequest>> violations =
                validator.validate(request);

        assertTrue(violations.stream().anyMatch(
                violation -> violation.getPropertyPath()
                        .toString().startsWith("emails")));
    }

    @Test
    void contactRequestShouldRejectNullPhoneElement() {
        ContactRequest request = createValidRequest();
        request.setPhones(Arrays.asList((ContactPhoneRequest) null));

        Set<ConstraintViolation<ContactRequest>> violations =
                validator.validate(request);

        assertTrue(violations.stream().anyMatch(
                violation -> violation.getPropertyPath()
                        .toString().startsWith("phones")));
    }

    @Test
    void contactRequestShouldAcceptEmptyEmailAndPhoneCollections() {
        ContactRequest request = createValidRequest();
        request.setEmails(List.of());
        request.setPhones(List.of());

        assertTrue(validator.validate(request).isEmpty());
    }

    @Test
    void contactRequestShouldAcceptValidData() {
        ContactRequest request = createValidRequest();

        ContactEmailRequest email = new ContactEmailRequest();
        email.setEmailAddress("jane@example.com");
        email.setLabel("Work");

        ContactPhoneRequest phone = new ContactPhoneRequest();
        phone.setPhoneNumber("03001234567");
        phone.setLabel("Mobile");

        request.setEmails(List.of(email));
        request.setPhones(List.of(phone));

        assertTrue(validator.validate(request).isEmpty());
    }

    private ContactRequest createValidRequest() {
        ContactRequest request = new ContactRequest();
        request.setFirstName("Jane");
        request.setLastName("Smith");
        return request;
    }
}
