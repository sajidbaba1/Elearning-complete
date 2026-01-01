package com.elearning.config;

import com.elearning.model.*;
import com.elearning.repository.UserRepository;
import com.elearning.repository.CourseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

        private final CourseRepository courseRepository;
        private final UserRepository userRepository;
        private final PasswordEncoder passwordEncoder;

        @Override
        public void run(String... args) throws Exception {
                // 1. Create Test Users for All Roles (if they don't exist)

                // Student User
                User student = userRepository.findByEmail("student@elearn.com").orElseGet(() -> {
                        User newUser = User.builder()
                                        .firstname("John")
                                        .lastname("Student")
                                        .email("student@elearn.com")
                                        .password(passwordEncoder.encode("password123"))
                                        .role(Role.STUDENT)
                                        .enabled(true)
                                        .build();
                        return userRepository.save(newUser);
                });

                // Instructor User
                User instructor = userRepository.findByEmail("instructor@elearn.com").orElseGet(() -> {
                        User newUser = User.builder()
                                        .firstname("Expert")
                                        .lastname("Teacher")
                                        .email("instructor@elearn.com")
                                        .password(passwordEncoder.encode("password123"))
                                        .role(Role.INSTRUCTOR)
                                        .enabled(true)
                                        .build();
                        return userRepository.save(newUser);
                });

                // Admin User
                User admin = userRepository.findByEmail("admin@elearn.com").orElseGet(() -> {
                        User newUser = User.builder()
                                        .firstname("Admin")
                                        .lastname("Manager")
                                        .email("admin@elearn.com")
                                        .password(passwordEncoder.encode("password123"))
                                        .role(Role.ADMIN)
                                        .enabled(true)
                                        .build();
                        return userRepository.save(newUser);
                });

                // Super Admin User
                User superAdmin = userRepository.findByEmail("superadmin@elearn.com").orElseGet(() -> {
                        User newUser = User.builder()
                                        .firstname("Super")
                                        .lastname("Admin")
                                        .email("superadmin@elearn.com")
                                        .password(passwordEncoder.encode("password123"))
                                        .role(Role.SUPER_ADMIN)
                                        .enabled(true)
                                        .build();
                        return userRepository.save(newUser);
                });

                System.out.println("Test Users Created/Verified:");
                System.out.println("  Student: student@elearn.com / password123");
                System.out.println("  Instructor: instructor@elearn.com / password123");
                System.out.println("  Admin: admin@elearn.com / password123");
                System.out.println("  Super Admin: superadmin@elearn.com / password123");

                // 2. Add Courses (only if they don't exist)
                if (courseRepository.count() > 0) {
                        System.out.println("Courses already exist. Skipping course seeding.");
                        return;
                }

                // 2. Add Courses
                List<Course> courses = Arrays.asList(
                                // WEB DEVELOPMENT
                                Course.builder()
                                                .name("Complete Full-Stack Web Development")
                                                .description("Master HTML, CSS, JS, React, and Node.js with real-world projects.")
                                                .price(4999.0)
                                                .category(CourseCategory.WEB_DEVELOPMENT)
                                                .status(CourseStatus.APPROVED)
                                                .image("https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80")
                                                .duration(45.5)
                                                .lessons(120)
                                                .highlights("Full lifetime access\nCertificate of completion\n50+ coding challenges\nReal-world projects")
                                                .instructor(instructor)
                                                .build(),
                                Course.builder()
                                                .name("Advanced React & Redux")
                                                .description("Deep dive into React hooks, context API, and state management with Redux.")
                                                .price(2999.0)
                                                .category(CourseCategory.WEB_DEVELOPMENT)
                                                .status(CourseStatus.APPROVED)
                                                .image("https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=800&q=80")
                                                .duration(28.0)
                                                .lessons(75)
                                                .highlights("Advanced hooks patterns\nRedux toolkit\nPerformance optimization\nTesting with Jest")
                                                .instructor(instructor)
                                                .build(),

                                // DATA SCIENCE
                                Course.builder()
                                                .name("Python for Data Science Masterclass")
                                                .description("Learn NumPy, Pandas, Matplotlib, and Scikit-Learn from scratch.")
                                                .price(5999.0)
                                                .category(CourseCategory.DATA_SCIENCE)
                                                .status(CourseStatus.APPROVED)
                                                .image("https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80")
                                                .duration(35.0)
                                                .lessons(90)
                                                .highlights("Python fundamentals\nData visualization\nStatistical analysis\nReal datasets")
                                                .instructor(instructor)
                                                .build(),
                                Course.builder()
                                                .name("Machine Learning A-Z")
                                                .description("Algorithms, Neural Networks, and AI concepts simplified.")
                                                .price(6999.0)
                                                .category(CourseCategory.DATA_SCIENCE)
                                                .status(CourseStatus.APPROVED)
                                                .image("https://images.unsplash.com/photo-1527689368864-3a821dbccc34?auto=format&fit=crop&w=800&q=80")
                                                .duration(42.0)
                                                .lessons(110)
                                                .highlights("ML algorithms\nNeural networks\nTensorFlow & PyTorch\nCapstone projects")
                                                .instructor(instructor)
                                                .build(),

                                // UI/UX DESIGN
                                Course.builder()
                                                .name("UI/UX Design Essentials in Figma")
                                                .description("Learn design principles and build stunning mobile/web interfaces.")
                                                .price(3499.0)
                                                .category(CourseCategory.UI_UX_DESIGN)
                                                .status(CourseStatus.APPROVED)
                                                .image("https://images.unsplash.com/photo-1586717791821-3f44a563eb4c?auto=format&fit=crop&w=800&q=80")
                                                .duration(22.5)
                                                .lessons(60)
                                                .highlights("Figma mastery\nDesign systems\nPrototyping\nUser research")
                                                .instructor(instructor)
                                                .build(),

                                // DIGITAL MARKETING
                                Course.builder()
                                                .name("Social Media Marketing Masterclass")
                                                .description("Grow your brand on Instagram, TikTok, and LinkedIn successfully.")
                                                .price(1999.0)
                                                .category(CourseCategory.DIGITAL_MARKETING)
                                                .status(CourseStatus.APPROVED)
                                                .image("https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=800&q=80")
                                                .duration(18.0)
                                                .lessons(50)
                                                .highlights("Content strategy\nGrowth hacking\nInfluencer marketing\nAnalytics")
                                                .instructor(instructor)
                                                .build(),

                                // BUSINESS
                                Course.builder()
                                                .name("Startup Fundamentals: Pre-seed to Scaling")
                                                .description("Validate your idea, find investors, and scale your business.")
                                                .price(7999.0)
                                                .category(CourseCategory.BUSINESS)
                                                .status(CourseStatus.APPROVED)
                                                .image("https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80")
                                                .duration(30.0)
                                                .lessons(80)
                                                .highlights("Business planning\nFundraising\nPitch deck creation\nScaling strategies")
                                                .instructor(instructor)
                                                .build(),

                                // CYBER SECURITY
                                Course.builder()
                                                .name("Ethical Hacking: The Complete Guide")
                                                .description("Penetration testing, network security, and bug bounty hunting.")
                                                .price(8999.0)
                                                .category(CourseCategory.CYBER_SECURITY)
                                                .status(CourseStatus.APPROVED)
                                                .image("https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80")
                                                .duration(50.0)
                                                .lessons(130)
                                                .highlights("Penetration testing\nNetwork security\nBug bounty\nCertification prep")
                                                .instructor(instructor)
                                                .build(),

                                // MOBILE DEVELOPMENT
                                Course.builder()
                                                .name("iOS Development with Swift UI")
                                                .description("Build beautiful native iOS apps for iPhones and iPads.")
                                                .price(4999.0)
                                                .category(CourseCategory.MOBILE_DEVELOPMENT)
                                                .status(CourseStatus.APPROVED)
                                                .image("https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=800&q=80")
                                                .duration(38.0)
                                                .lessons(95)
                                                .highlights("SwiftUI fundamentals\nApp Store deployment\nCore Data\nPush notifications")
                                                .instructor(instructor)
                                                .build());

                courseRepository.saveAll(courses);
                System.out.println("Data Seeding Completed: " + courses.size() + " Courses Added.");
        }
}
