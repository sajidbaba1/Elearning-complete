package com.elearning.controller;

import com.elearning.model.Course;
import com.elearning.model.CourseCategory;
import com.elearning.model.CourseStatus;
import com.elearning.model.User;
import com.elearning.repository.CourseRepository;
import com.elearning.repository.ReviewRepository;
import com.elearning.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/courses")
@RequiredArgsConstructor
public class CourseController {

    private final CourseRepository courseRepository;
    private final NotificationService notificationService;
    private final ReviewRepository reviewRepository;

    private CourseResponse mapToResponse(Course course) {
        var reviews = reviewRepository.findByCourse(course);
        double avg = reviews.isEmpty() ? 0.0
                : reviews.stream().mapToInt(com.elearning.model.Review::getRating).average().orElse(0.0);

        return CourseResponse.builder()
                .id(course.getId())
                .name(course.getName())
                .description(course.getDescription())
                .price(course.getPrice())
                .category(course.getCategory())
                .status(course.getStatus())
                .image(course.getImage())
                .instructorId(course.getInstructor().getId())
                .instructorName(course.getInstructor().getFirstname() + " " + course.getInstructor().getLastname())
                .averageRating(avg)
                .reviewCount(reviews.size())
                .duration(course.getDuration())
                .lessons(course.getLessons())
                .highlights(course.getHighlights())
                .build();
    }

    @PostMapping
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public ResponseEntity<CourseResponse> createCourse(@RequestBody CourseRequest request) {
        User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Course course = Course.builder()
                .name(request.getName())
                .description(request.getDescription())
                .price(request.getPrice())
                .category(request.getCategory())
                .image(request.getImage())
                .duration(request.getDuration())
                .lessons(request.getLessons())
                .highlights(request.getHighlights())
                .instructor(user)
                .status(CourseStatus.PENDING)
                .build();

        Course saved = courseRepository.save(course);

        notificationService.notifyAdmins("New course '" + course.getName() + "' created by " + user.getFirstname()
                + " is pending approval.");

        return ResponseEntity.ok(mapToResponse(saved));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public ResponseEntity<List<CourseResponse>> getMyCourses() {
        User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        List<Course> courses = courseRepository.findByInstructor(user);
        return ResponseEntity.ok(courses.stream().map(this::mapToResponse).collect(Collectors.toList()));
    }

    @GetMapping("/pending")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<List<CourseResponse>> getPendingCourses() {
        List<Course> courses = courseRepository.findByStatus(CourseStatus.PENDING);
        return ResponseEntity.ok(courses.stream().map(this::mapToResponse).collect(Collectors.toList()));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<CourseResponse> updateStatus(@PathVariable Integer id,
            @RequestParam CourseStatus status) {
        Course course = courseRepository.findById(id).orElseThrow();
        course.setStatus(status);
        Course saved = courseRepository.save(course);

        notificationService.createNotification(course.getInstructor(),
                "Your course '" + course.getName() + "' has been " + status.name().toLowerCase() + ".");

        return ResponseEntity.ok(mapToResponse(saved));
    }

    @GetMapping
    public ResponseEntity<List<CourseResponse>> getCourses(@RequestParam(required = false) CourseCategory category) {
        List<Course> courses;
        if (category != null) {
            courses = courseRepository.findByCategory(category).stream()
                    .filter(c -> c.getStatus() == CourseStatus.APPROVED)
                    .collect(Collectors.toList());
        } else {
            courses = courseRepository.findByStatus(CourseStatus.APPROVED);
        }
        return ResponseEntity.ok(courses.stream().map(this::mapToResponse).collect(Collectors.toList()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CourseResponse> getCourseById(@PathVariable Integer id) {
        Course course = courseRepository.findById(id).orElseThrow();
        return ResponseEntity.ok(mapToResponse(course));
    }
}
