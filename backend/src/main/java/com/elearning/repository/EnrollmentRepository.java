package com.elearning.repository;

import com.elearning.model.Course;
import com.elearning.model.Enrollment;
import com.elearning.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Integer> {
    List<Enrollment> findByStudent(User student);

    List<Enrollment> findByCourseInstructor(User instructor);

    boolean existsByStudentIdAndCourseId(Integer studentId, Integer courseId);
}
