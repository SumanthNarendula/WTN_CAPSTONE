package com.learnsphere.batch;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface BatchRepository extends MongoRepository<Batch, String> {
    Page<Batch> findByCodeContainingIgnoreCaseOrNameContainingIgnoreCase(String code, String name, Pageable pageable);

    Page<Batch> findByDepartmentIdAndActiveTrue(String departmentId, Pageable pageable);

    Page<Batch> findByDepartmentIdAndActiveFalse(String departmentId, Pageable pageable);

    Page<Batch> findByActiveTrue(Pageable pageable);

    Page<Batch> findByActiveFalse(Pageable pageable);

    boolean existsByCodeIgnoreCase(String code);

    long countByDepartmentId(String departmentId);

    long countByActive(boolean active);
}
