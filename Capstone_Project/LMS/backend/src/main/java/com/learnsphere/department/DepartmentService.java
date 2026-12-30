package com.learnsphere.department;

import com.learnsphere.batch.BatchRepository;
import com.learnsphere.common.ApiException;
import com.learnsphere.common.PageResponse;
import com.learnsphere.user.Role;
import com.learnsphere.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class DepartmentService {

    private final DepartmentRepository repository;
    private final UserRepository userRepository;
    private final BatchRepository batchRepository;

    public PageResponse<DepartmentResponse> list(String q, Boolean active, int page, int size) {
        Pageable pageable = PageRequest.of(page, Math.min(size, 100));
        Page<Department> result;
        if (q != null && !q.isBlank()) {
            result = repository.findByNameContainingIgnoreCaseOrCodeContainingIgnoreCase(
                    q.trim(), q.trim(), pageable);
        } else if (active != null) {
            result = repository.findAllByActive(active, pageable);
        } else {
            result = repository.findAll(pageable);
        }
        return PageResponse.from(result.map(this::toResponse));
    }

    public DepartmentResponse create(DepartmentRequest request) {
        if (repository.existsByCodeIgnoreCase(request.getCode())) {
            throw ApiException.conflict("A department with code " + request.getCode() + " already exists.");
        }
        Department department = Department.builder()
                .code(normalizeCode(request.getCode()))
                .name(request.getName().trim())
                .description(request.getDescription())
                .headUserId(request.getHeadUserId())
                .headName(request.getHeadName())
                .active(request.getActive() == null || request.getActive())
                .build();
        return toResponse(repository.save(department));
    }

    public DepartmentResponse update(String id, DepartmentRequest request) {
        Department department = repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Department not found."));
        String code = normalizeCode(request.getCode());
        if (!code.equals(department.getCode()) && repository.existsByCodeIgnoreCase(code)) {
            throw ApiException.conflict("A department with code " + code + " already exists.");
        }
        department.setCode(code);
        department.setName(request.getName().trim());
        department.setDescription(request.getDescription());
        department.setHeadUserId(request.getHeadUserId());
        department.setHeadName(request.getHeadName());
        if (request.getActive() != null) department.setActive(request.getActive());
        return toResponse(repository.save(department));
    }

    public DepartmentResponse setActive(String id, boolean active) {
        Department department = repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Department not found."));
        department.setActive(active);
        return toResponse(repository.save(department));
    }

    public DepartmentResponse toResponse(Department department) {
        long students = userRepository.countByDepartment(department.getName());
        long instructors = userRepository.countByDepartmentAndRole(department.getName(), Role.INSTRUCTOR);
        long batches = batchRepository.countByDepartmentId(department.getId());
        return DepartmentResponse.builder()
                .id(department.getId())
                .code(department.getCode())
                .name(department.getName())
                .description(department.getDescription())
                .headUserId(department.getHeadUserId())
                .headName(department.getHeadName())
                .active(department.isActive())
                .studentCount(students)
                .instructorCount(instructors)
                .batchCount(batches)
                .createdAt(department.getCreatedAt())
                .updatedAt(department.getUpdatedAt())
                .build();
    }

    private String normalizeCode(String code) {
        return code == null ? "" : code.trim().toUpperCase();
    }
}
