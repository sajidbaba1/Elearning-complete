package com.elearning.repository;

import com.elearning.model.Course;
import com.elearning.model.CourseCategory;
import com.elearning.model.CourseStatus;
import com.elearning.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Integer> {
    List<Course> findByInstructor(User instructor);

    List<Course> findByStatus(CourseStatus status);

    List<Course> findByCategory(CourseCategory category);

    List<Course> findByNameContainingIgnoreCase(String name);
}
