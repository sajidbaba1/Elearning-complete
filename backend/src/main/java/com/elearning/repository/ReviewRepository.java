package com.elearning.repository;

import com.elearning.model.Review;
import com.elearning.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Integer> {
    List<Review> findByCourse(Course course);
}
