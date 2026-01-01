package com.elearning.repository;

import com.elearning.model.Course;
import com.elearning.model.Favorite;
import com.elearning.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FavoriteRepository extends JpaRepository<Favorite, Integer> {
    List<Favorite> findByUser(User user);

    Optional<Favorite> findByUserAndCourse(User user, Course course);
}
