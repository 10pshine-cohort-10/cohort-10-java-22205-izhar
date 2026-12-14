package com.tenpearls.contactmanagement.contact.dto;

public class ContactEmailResponse {

    private Long id;
    private String emailAddress;
    private String label;

    public ContactEmailResponse() {
    }

    public ContactEmailResponse(Long id, String emailAddress, String label) {
        this.id = id;
        this.emailAddress = emailAddress;
        this.label = label;
    }

    public Long getId() { return id; }
    public String getEmailAddress() { return emailAddress; }
    public String getLabel() { return label; }
}
