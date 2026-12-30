package com.learnsphere.batch;

import com.learnsphere.common.ApiException;
import com.learnsphere.common.PageResponse;
import com.learnsphere.department.DepartmentRepository;
import com.learnsphere.user.Role;
import com.learnsphere.user.User;
import com.learnsphere.user.UserRepository;
import com.learnsphere.user.UserStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class BatchService {

    private final BatchRepository repository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;

    public PageResponse<BatchResponse> list(String q, String departmentId, Boolean active, int page, int size) {
        Pageable pageable = PageRequest.of(page, Math.min(size, 100));
        Page<Batch> result;
        if (q != null && !q.isBlank()) {
            result = repository.findByCodeContainingIgnoreCaseOrNameContainingIgnoreCase(
                    q.trim(), q.trim(), pageable);
        } else if (departmentId != null && active != null) {
            result = active
                    ? repository.findByDepartmentIdAndActiveTrue(departmentId, pageable)
                    : repository.findByDepartmentIdAndActiveFalse(departmentId, pageable);
        } else if (departmentId != null) {
            result = repository.findByDepartmentIdAndActiveTrue(departmentId, pageable);
        } else if (active != null) {
            result = active ? repository.findByActiveTrue(pageable) : repository.findByActiveFalse(pageable);
        } else {
            result = repository.findAll(pageable);
        }
        return PageResponse.from(result.map(this::toResponse));
    }

    public BatchResponse create(BatchRequest request) {
        Batch batch = newBatch(request, null);
        return toResponse(repository.save(batch));
    }

    public BatchResponse update(String id, BatchRequest request) {
        Batch batch = repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Batch not found."));
        applyChanges(batch, request, null);
        return toResponse(repository.save(batch));
    }

    public BatchResponse setActive(String id, boolean active) {
        Batch batch = repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Batch not found."));
        batch.setActive(active);
        return toResponse(repository.save(batch));
    }

    public BatchResponse replaceStudents(String id, List<String> studentIds) {
        Batch batch = repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Batch not found."));
        applyStudents(batch, studentIds == null ? List.of() : studentIds);
        return toResponse(repository.save(batch));
    }

    public BatchResponse addStudents(String id, List<String> studentIds) {
        Batch batch = repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Batch not found."));
        List<String> merged = new ArrayList<>(batch.getStudentIds());
        if (studentIds != null) {
            for (String studentId : studentIds) {
                if (!merged.contains(studentId)) merged.add(studentId);
            }
        }
        applyStudents(batch, merged);
        return toResponse(repository.save(batch));
    }

    public BatchResponse removeStudent(String id, String studentId) {
        Batch batch = repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Batch not found."));
        if (!batch.getStudentIds().remove(studentId)) {
            throw ApiException.notFound("Student is not assigned to this batch.");
        }
        return toResponse(repository.save(batch));
    }

    public List<UserSummary> assignedStudents(String id) {
        Batch batch = repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Batch not found."));
        return userRepository.findAllById(batch.getStudentIds()).stream()
                .map(this::toSummary)
                .toList();
    }

    public PageResponse<UserSummary> studentOptions(String q, int page, int size) {
        Pageable pageable = PageRequest.of(page, Math.min(size, 100));
        String regex = q == null || q.isBlank() ? ".*" : q.trim();
        Page<User> users = userRepository.searchStudents(
                Role.STUDENT, UserStatus.ACTIVE, regex, regex, pageable);
        return PageResponse.from(users.map(this::toSummary));
    }

    private Batch newBatch(BatchRequest request, String existingId) {
        if (request.getCode() == null || request.getCode().isBlank()) {
            throw ApiException.badRequest("Batch code is required.");
        }
        if (request.getName() == null || request.getName().isBlank()) {
            throw ApiException.badRequest("Batch name is required.");
        }
        if (repository.existsByCodeIgnoreCase(request.getCode())
                && (existingId == null || !repository.findById(existingId).orElseThrow().getCode()
                .equalsIgnoreCase(request.getCode()))) {
            throw ApiException.conflict("A batch with code " + request.getCode() + " already exists.");
        }
        var department = request.getDepartmentId() == null ? null : departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> ApiException.badRequest("Department not found."));
        if (request.getDepartmentId() != null && department == null) {
            throw ApiException.badRequest("Department not found.");
        }
        if (request.getInstructorId() != null && !request.getInstructorId().isBlank()) {
            userRepository.findById(request.getInstructorId()).orElseThrow(() ->
                    ApiException.badRequest("Instructor not found."));
        }
        int capacity = request.getCapacity() == null ? 60 : request.getCapacity();
        if (capacity < 1 || capacity > 1000) {
            throw ApiException.badRequest("Capacity must be between 1 and 1000.");
        }
        Batch batch = Batch.builder()
                .code(request.getCode().trim().toUpperCase())
                .name(request.getName().trim())
                .departmentId(request.getDepartmentId())
                .departmentName(department == null ? null : department.getName())
                .academicYear(request.getAcademicYear())
                .instructorId(request.getInstructorId())
                .instructorName(request.getInstructorName())
                .capacity(capacity)
                .active(request.getActive() == null || request.getActive())
                .studentIds(request.getStudentIds() == null ? new ArrayList<>() : new ArrayList<>(request.getStudentIds()))
                .build();
        applyStudents(batch, batch.getStudentIds());
        return batch;
    }

    private void applyChanges(Batch batch, BatchRequest request, String existingId) {
        if (request.getCode() != null && !request.getCode().isBlank()
                && !request.getCode().equalsIgnoreCase(batch.getCode())) {
            if (repository.existsByCodeIgnoreCase(request.getCode())) {
                throw ApiException.conflict("A batch with code " + request.getCode() + " already exists.");
            }
            batch.setCode(request.getCode().trim().toUpperCase());
        }
        if (request.getName() != null && !request.getName().isBlank()) batch.setName(request.getName().trim());
        if (request.getDepartmentId() != null) {
            var department = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> ApiException.badRequest("Department not found."));
            batch.setDepartmentId(department.getId());
            batch.setDepartmentName(department.getName());
        }
        if (request.getAcademicYear() != null) batch.setAcademicYear(request.getAcademicYear());
        if (request.getInstructorId() != null) {
            if (!request.getInstructorId().isBlank()) {
                User instructor = userRepository.findById(request.getInstructorId()).orElseThrow(() ->
                        ApiException.badRequest("Instructor not found."));
                batch.setInstructorId(instructor.getId());
                batch.setInstructorName(instructor.getFullName());
            } else {
                batch.setInstructorId(null);
                batch.setInstructorName(null);
            }
        } else if (request.getInstructorName() != null) {
            batch.setInstructorName(request.getInstructorName());
        }
        if (request.getCapacity() != null) {
            if (request.getCapacity() < 1 || request.getCapacity() > 1000) {
                throw ApiException.badRequest("Capacity must be between 1 and 1000.");
            }
            if (request.getCapacity() < batch.getStudentIds().size()) {
                throw ApiException.badRequest(
                        "Capacity cannot be lower than the current student count (" + batch.getStudentIds().size() + ").");
            }
            batch.setCapacity(request.getCapacity());
        }
        if (request.getActive() != null) batch.setActive(request.getActive());
        if (request.getStudentIds() != null) applyStudents(batch, request.getStudentIds());
    }

    private void applyStudents(Batch batch, List<String> studentIds) {
        if (studentIds == null) studentIds = List.of();
        Set<String> unique = new HashSet<>(studentIds);
        if (unique.size() != studentIds.size()) {
            throw ApiException.badRequest("Duplicate student IDs are not allowed.");
        }
        if (!studentIds.isEmpty()) {
            List<User> students = userRepository.findAllById(studentIds);
            if (students.size() != studentIds.size()) {
                throw ApiException.badRequest("One or more students were not found.");
            }
            for (User student : students) {
                if (student.getRole() != Role.STUDENT || student.getStatus() != UserStatus.ACTIVE) {
                    throw ApiException.badRequest("Only active students can be assigned to a batch.");
                }
            }
        }
        if (studentIds.size() > batch.getCapacity()) {
            throw ApiException.badRequest(
                    "Batch capacity is " + batch.getCapacity() + " but " + studentIds.size() + " students were supplied.");
        }
        batch.setStudentIds(new ArrayList<>(studentIds));
    }

    private UserSummary toSummary(User user) {
        return UserSummary.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .department(user.getDepartment())
                .build();
    }

    public BatchResponse toResponse(Batch batch) {
        List<User> students = userRepository.findAllById(batch.getStudentIds());
        List<UserSummary> summaries = students.stream().map(this::toSummary).toList();
        return BatchResponse.builder()
                .id(batch.getId())
                .code(batch.getCode())
                .name(batch.getName())
                .departmentId(batch.getDepartmentId())
                .departmentName(batch.getDepartmentName())
                .academicYear(batch.getAcademicYear())
                .instructorId(batch.getInstructorId())
                .instructorName(batch.getInstructorName())
                .capacity(batch.getCapacity())
                .studentIds(new ArrayList<>(batch.getStudentIds()))
                .students(summaries)
                .studentCount(batch.getStudentIds().size())
                .availableSeats(Math.max(0, batch.getCapacity() - batch.getStudentIds().size()))
                .active(batch.isActive())
                .createdAt(batch.getCreatedAt())
                .updatedAt(batch.getUpdatedAt())
                .build();
    }
}
