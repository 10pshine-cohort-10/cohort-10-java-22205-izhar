package com.tenpearls.contactmanagement.contact.dto;

import java.time.LocalDateTime;
import java.util.List;

public class ContactResponse {

    private Long id;
    private String firstName;
    private String lastName;
    private String title;
    private List<ContactEmailResponse> emails;
    private List<ContactPhoneResponse> phones;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public ContactResponse() {
    }

    public ContactResponse(Long id, String firstName, String lastName, String title,
            List<ContactEmailResponse> emails, List<ContactPhoneResponse> phones,
            LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.id = id;
        this.firstName = firstName;
        this.lastName = lastName;
        this.title = title;
        this.emails = emails;
        this.phones = phones;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getId() { return id; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getTitle() { return title; }
    public List<ContactEmailResponse> getEmails() { return emails; }
    public List<ContactPhoneResponse> getPhones() { return phones; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
