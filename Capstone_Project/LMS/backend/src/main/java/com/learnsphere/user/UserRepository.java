package com.learnsphere.user;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    long countByRole(Role role);
    long countByStatus(UserStatus status);
    long countByDepartment(String department);
    long countByDepartmentAndRole(String department, Role role);
    Page<User> findByRole(Role role, Pageable pageable);
    Page<User> findByFullNameContainingIgnoreCaseOrEmailContainingIgnoreCase(String name, String email, Pageable pageable);

    @Query("{ 'role': ?0, 'status': ?1, '$or': [{'fullName': {$regex: ?2, $options: 'i'}}, {'email': {$regex: ?3, $options: 'i'}}] }")
    Page<User> searchStudents(Role role, UserStatus status, String name, String email, Pageable pageable);
}
