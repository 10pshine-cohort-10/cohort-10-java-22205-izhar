
package com.tenpearls.contactmanagement.contact.repository;

import java.util.Optional;

import com.tenpearls.contactmanagement.contact.entity.Contact;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ContactRepository extends JpaRepository<Contact, Long> {

    // Retrieve all contacts belonging to a specific user.
    Page<Contact> findAllByUser_Id(Long userId, Pageable pageable);

    // Retrieve a contact only if it belongs to the authenticated user.
    @EntityGraph(attributePaths = {"emails", "phones"})
    Optional<Contact> findByIdAndUser_Id(Long id, Long userId);

    // Search contacts by first name or last name for a specific user.
    @Query(
            value = """
                    SELECT c FROM Contact c
                    WHERE c.user.id = :userId
                    AND (
                        LOWER(c.firstName) LIKE LOWER(CONCAT('%', :search, '%'))
                        OR LOWER(c.lastName) LIKE LOWER(CONCAT('%', :search, '%'))
                    )
                    """,
            countQuery = """
                    SELECT COUNT(c) FROM Contact c
                    WHERE c.user.id = :userId
                    AND (
                        LOWER(c.firstName) LIKE LOWER(CONCAT('%', :search, '%'))
                        OR LOWER(c.lastName) LIKE LOWER(CONCAT('%', :search, '%'))
                    )
                    """
    )
    Page<Contact> searchByName(
            @Param("userId") Long userId,
            @Param("search") String search,
            Pageable pageable
    );
}
