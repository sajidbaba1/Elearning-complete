package com.elearning.controller;

import com.elearning.model.Review;
import com.elearning.model.User;
import com.elearning.repository.ReviewRepository;
import com.elearning.repository.CourseRepository;
import com.elearning.repository.EnrollmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewRepository reviewRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;

    @PostMapping("/{courseId}")
    public ResponseEntity<?> addReview(@PathVariable Integer courseId, @RequestBody Review review) {
        User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        // Safety check: must have enrolled to review
        boolean hasEnrolled = enrollmentRepository.existsByStudentIdAndCourseId(user.getId(), courseId);
        if (!hasEnrolled) {
            return ResponseEntity.badRequest().body("You can only review courses you have enrolled in.");
        }

        review.setUser(user);

        var course = courseRepository.findById(courseId);
        if (course.isEmpty()) {
            return ResponseEntity.badRequest().body("Course not found");
        }

        review.setCourse(course.get());
        Review saved = reviewRepository.save(review);
        return ResponseEntity.ok(mapToResponse(saved));
    }

    private ReviewResponse mapToResponse(Review review) {
        return ReviewResponse.builder()
                .id(review.getId())
                .userId(review.getUser().getId())
                .userName(review.getUser().getFirstname() + " " + review.getUser().getLastname())
                .rating(review.getRating())
                .comment(review.getComment())
                .createdAt(review.getCreatedAt())
                .build();
    }

    @GetMapping("/course/{courseId}")
    public ResponseEntity<List<ReviewResponse>> getCourseReviews(@PathVariable Integer courseId) {
        var course = courseRepository.findById(courseId);
        if (course.isEmpty())
            return ResponseEntity.notFound().build();

        return ResponseEntity.ok(reviewRepository.findByCourse(course.get()).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList()));
    }
}
