package com.elearning.controller;

import com.elearning.model.Favorite;
import com.elearning.model.Course;
import com.elearning.model.User;
import com.elearning.repository.FavoriteRepository;
import com.elearning.repository.CourseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/favorites")
@RequiredArgsConstructor
public class FavoriteController {

    private final FavoriteRepository favoriteRepository;
    private final CourseRepository courseRepository;
    private final com.elearning.repository.ReviewRepository reviewRepository;

    @GetMapping
    public ResponseEntity<List<CourseResponse>> getMyFavorites() {
        User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(favoriteRepository.findByUser(user).stream()
                .map(f -> mapToResponse(f.getCourse()))
                .collect(Collectors.toList()));
    }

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

    @PostMapping("/{courseId}")
    public ResponseEntity<?> toggleFavorite(@PathVariable Integer courseId) {
        User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        var existing = favoriteRepository.findByUserAndCourse(user, course);
        if (existing.isPresent()) {
            favoriteRepository.delete(existing.get());
            return ResponseEntity.ok(Map.of("message", "Removed from favorites", "status", false));
        } else {
            favoriteRepository.save(Favorite.builder().user(user).course(course).build());
            return ResponseEntity.ok(Map.of("message", "Added to favorites", "status", true));
        }
    }

    @GetMapping("/{courseId}/check")
    public ResponseEntity<Map<String, Boolean>> checkFavorite(@PathVariable Integer courseId) {
        User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));
        boolean exists = favoriteRepository.findByUserAndCourse(user, course).isPresent();
        return ResponseEntity.ok(Map.of("isFavorite", exists));
    }
}
