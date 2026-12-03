
package com.tenpearls.contactmanagement.user.repository;

import com.tenpearls.contactmanagement.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Optional<User> findByPhone(String phone);

    boolean existsByEmail(String email);

    boolean existsByPhone(String phone);

    @Query("SELECT user.version FROM User user WHERE user.id = :userId")
    Optional<Long> findVersionById(@Param("userId") Long userId);
}
