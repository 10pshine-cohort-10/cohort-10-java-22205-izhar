package com.tenpearls.contactmanagement.contact.dto;

public class ContactSummaryResponse {

    private Long id;
    private String firstName;
    private String lastName;
    private String title;

    public ContactSummaryResponse() {
    }

    public ContactSummaryResponse(Long id, String firstName, String lastName, String title) {
        this.id = id;
        this.firstName = firstName;
        this.lastName = lastName;
        this.title = title;
    }

    public Long getId() { return id; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getTitle() { return title; }
}
