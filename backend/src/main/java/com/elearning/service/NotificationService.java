package com.elearning.service;

import com.elearning.model.Notification;
import com.elearning.model.Role;
import com.elearning.model.User;
import com.elearning.repository.NotificationRepository;
import com.elearning.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public void createNotification(User recipient, String message) {
        Notification notification = Notification.builder()
                .recipient(recipient)
                .message(message)
                .isRead(false)
                .createdAt(LocalDateTime.now())
                .build();
        notificationRepository.save(notification);
    }

    public void notifyAdmins(String message) {
        List<User> admins = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.ADMIN || u.getRole() == Role.SUPER_ADMIN)
                .toList();

        for (User admin : admins) {
            createNotification(admin, message);
        }
    }

    public List<Notification> getMyNotifications(User user) {
        return notificationRepository.findByRecipientOrderByCreatedAtDesc(user);
    }

    public void markAsRead(Integer id) {
        notificationRepository.findById(id).ifPresent(n -> {
            n.setRead(true);
            notificationRepository.save(n);
        });
    }

    public void broadcastNotification(String targetAudience, String title, String message) {
        List<User> recipients;

        if ("ALL".equals(targetAudience)) {
            recipients = userRepository.findAll();
        } else if ("STUDENT".equals(targetAudience)) {
            recipients = userRepository.findByRole(Role.STUDENT);
        } else if ("INSTRUCTOR".equals(targetAudience)) {
            recipients = userRepository.findByRole(Role.INSTRUCTOR);
        } else {
            return;
        }

        String fullMessage = title + ": " + message;
        for (User recipient : recipients) {
            createNotification(recipient, fullMessage);
        }
    }
}
