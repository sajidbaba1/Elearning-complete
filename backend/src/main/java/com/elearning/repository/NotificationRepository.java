package com.elearning.repository;

import com.elearning.model.Notification;
import com.elearning.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Integer> {
    List<Notification> findByRecipientOrderByCreatedAtDesc(User recipient);
}
