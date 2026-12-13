
package com.tenpearls.contactmanagement.contact.dto;

import java.util.ArrayList;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class ContactRequest {

    @NotBlank(message = "First name is required")
    @Size(max = 100, message = "First name cannot exceed 100 characters")
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(max = 100, message = "Last name cannot exceed 100 characters")
    private String lastName;

    @Size(max = 100, message = "Title cannot exceed 100 characters")
    private String title;

    private List<@NotNull(message = "Email entry cannot be null")
            @Valid ContactEmailRequest> emails = new ArrayList<>();

    private List<@NotNull(message = "Phone entry cannot be null")
            @Valid ContactPhoneRequest> phones = new ArrayList<>();

    public ContactRequest() {
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public List<ContactEmailRequest> getEmails() {
        return emails;
    }

    public void setEmails(List<ContactEmailRequest> emails) {
        this.emails = emails == null ? new ArrayList<>() : emails;
    }

    public List<ContactPhoneRequest> getPhones() {
        return phones;
    }

    public void setPhones(List<ContactPhoneRequest> phones) {
        this.phones = phones == null ? new ArrayList<>() : phones;
    }
}
