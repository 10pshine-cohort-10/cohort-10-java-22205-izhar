package com.tenpearls.contactmanagement.contact.dto;

public class ContactPhoneResponse {

    private Long id;
    private String phoneNumber;
    private String label;

    public ContactPhoneResponse() {
    }

    public ContactPhoneResponse(Long id, String phoneNumber, String label) {
        this.id = id;
        this.phoneNumber = phoneNumber;
        this.label = label;
    }

    public Long getId() { return id; }
    public String getPhoneNumber() { return phoneNumber; }
    public String getLabel() { return label; }
}
