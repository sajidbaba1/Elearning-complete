package com.elearning.controller;

import com.elearning.model.ChatMessage;
import com.elearning.model.User;
import com.elearning.repository.ChatMessageRepository;
import com.elearning.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatMessageRepository chatRepository;
    private final UserRepository userRepository;

    @PostMapping("/send")
    public ResponseEntity<ChatMessage> sendMessage(@RequestBody Map<String, Object> payload) {
        User sender = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Integer receiverId = Integer.valueOf(payload.get("receiverId").toString());
        String content = payload.get("content").toString();
        String attachment = payload.get("attachment") != null ? payload.get("attachment").toString() : null;

        ChatMessage message = ChatMessage.builder()
                .senderId(sender.getId())
                .receiverId(receiverId)
                .content(content)
                .attachment(attachment)
                .build();

        return ResponseEntity.ok(chatRepository.save(message));
    }

    @GetMapping("/messages/{userId}")
    public ResponseEntity<List<ChatMessage>> getMessages(@PathVariable Integer userId) {
        User currentUser = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(chatRepository.findBySenderIdAndReceiverIdOrSenderIdAndReceiverIdOrderByTimestampAsc(
                currentUser.getId(), userId, userId, currentUser.getId()));
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> getUsers() {
        return ResponseEntity.ok(userRepository.findAll().stream()
                .map(u -> UserResponse.builder()
                        .id(u.getId())
                        .firstname(u.getFirstname())
                        .lastname(u.getLastname())
                        .email(u.getEmail())
                        .avatar(u.getAvatar())
                        .role(u.getRole())
                        .enabled(u.isEnabled())
                        .build())
                .collect(Collectors.toList()));
    }
}
