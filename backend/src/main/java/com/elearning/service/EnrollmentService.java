package com.elearning.service;

import com.elearning.model.Enrollment;
import com.elearning.model.Course;
import com.elearning.model.User;
import com.elearning.repository.EnrollmentRepository;
import com.elearning.repository.CourseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final CourseRepository courseRepository;
    private final WalletService walletService;
    private final NotificationService notificationService;

    @Transactional
    public Enrollment createEnrollment(User user, Integer courseId, LocalDateTime enrollmentDate) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        Double total = course.getPrice();

        // 1. Process Payment
        walletService.transferEnrollmentFunds(user, course.getInstructor(), total);

        // 2. Create Enrollment
        Enrollment enrollment = Enrollment.builder()
                .student(user)
                .course(course)
                .enrollmentDate(enrollmentDate)
                .paidAmount(total)
                .status("CONFIRMED")
                .build();

        Enrollment saved = enrollmentRepository.save(enrollment);

        // 3. Notify Instructor
        notificationService.createNotification(course.getInstructor(),
                "New enrollment for " + course.getName() + " by " + user.getFirstname() + ". You earned $"
                        + (total * 0.9));

        // 4. Notify Student
        notificationService.createNotification(user,
                "Enrollment confirmed for " + course.getName() + "!");

        return saved;
    }

    public List<Enrollment> getMyEnrollments(User user) {
        return enrollmentRepository.findByStudent(user);
    }

    public List<Enrollment> getInstructorEnrollments(User instructor) {
        return enrollmentRepository.findByCourseInstructor(instructor);
    }
}
