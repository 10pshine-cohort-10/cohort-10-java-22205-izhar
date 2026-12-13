
package com.tenpearls.contactmanagement.contact.dto;

import static org.junit.jupiter.api.Assertions.*;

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

        assertFalse(violations.isEmpty());
        assertTrue(violations.stream().anyMatch(
                violation -> violation.getPropertyPath()
                        .toString().equals("firstName")));
    }

    @Test
    void contactRequestShouldRejectInvalidNestedEmail() {
        ContactRequest request = new ContactRequest();
        request.setFirstName("Jane");
        request.setLastName("Smith");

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
    void contactRequestShouldAcceptValidData() {
        ContactRequest request = new ContactRequest();
        request.setFirstName("Jane");
        request.setLastName("Smith");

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
}
