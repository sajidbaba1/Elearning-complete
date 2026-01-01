package com.elearning.controller;

import com.elearning.model.Enrollment;
import com.elearning.model.User;
import com.elearning.service.EnrollmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/enrollments")
@RequiredArgsConstructor
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    private EnrollmentResponse mapToResponse(Enrollment e) {
        return EnrollmentResponse.builder()
                .id(e.getId())
                .studentId(e.getStudent().getId())
                .studentName(e.getStudent().getFirstname() + " " + e.getStudent().getLastname())
                .courseId(e.getCourse().getId())
                .courseName(e.getCourse().getName())
                .enrollmentDate(e.getEnrollmentDate())
                .paidAmount(e.getPaidAmount())
                .status(e.getStatus())
                .createdAt(e.getCreatedAt())
                .build();
    }

    @PostMapping
    public ResponseEntity<EnrollmentResponse> createEnrollment(@RequestBody EnrollmentRequest request) {
        User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Enrollment enrollment = enrollmentService.createEnrollment(user, request.getCourseId(),
                request.getEnrollmentDate());
        return ResponseEntity.ok(mapToResponse(enrollment));
    }

    @GetMapping("/my")
    public ResponseEntity<List<EnrollmentResponse>> getMyEnrollments() {
        User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(enrollmentService.getMyEnrollments(user).stream()
                .map(this::mapToResponse).collect(Collectors.toList()));
    }

    @GetMapping("/instructor")
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public ResponseEntity<List<EnrollmentResponse>> getInstructorEnrollments() {
        User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(enrollmentService.getInstructorEnrollments(user).stream()
                .map(this::mapToResponse).collect(Collectors.toList()));
    }
}
