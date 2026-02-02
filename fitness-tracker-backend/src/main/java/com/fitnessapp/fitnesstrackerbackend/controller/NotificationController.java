package com.fitnessapp.fitnesstrackerbackend.controller;

import com.fitnessapp.fitnesstrackerbackend.entity.Notification;
import com.fitnessapp.fitnesstrackerbackend.entity.User;
import com.fitnessapp.fitnesstrackerbackend.service.NotificationService;
import com.fitnessapp.fitnesstrackerbackend.service.UserService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {
    private final NotificationService notificationService;
    private final UserService userService;

    public NotificationController(NotificationService notificationService, UserService userService) {
        this.notificationService = notificationService;
        this.userService = userService;
    }

    @GetMapping("/unread")
    public List<Notification> getUnreadNotifications(@RequestHeader("X-User-Id") Long requesterId) {
        User requester = userService.getUserById(requesterId);
        if (requester == null || requester.getRole() != User.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
        }
        return notificationService.getUnreadNotifications();
    }

    @GetMapping
    public List<Notification> getAllNotifications(@RequestHeader("X-User-Id") Long requesterId) {
        User requester = userService.getUserById(requesterId);
        if (requester == null || requester.getRole() != User.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
        }
        return notificationService.getAllNotifications();
    }

    @GetMapping("/count")
    public Map<String, Long> getUnreadCount(@RequestHeader("X-User-Id") Long requesterId) {
        User requester = userService.getUserById(requesterId);
        if (requester == null || requester.getRole() != User.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
        }
        Map<String, Long> response = new HashMap<>();
        response.put("count", notificationService.getUnreadCount());
        return response;
    }

    @PutMapping("/{notificationId}/read")
    public Notification markAsRead(@PathVariable Long notificationId, @RequestHeader("X-User-Id") Long requesterId) {
        User requester = userService.getUserById(requesterId);
        if (requester == null || requester.getRole() != User.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
        }
        Notification notification = notificationService.markAsRead(notificationId);
        if (notification == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found");
        }
        return notification;
    }

    @PutMapping("/read-all")
    public Map<String, String> markAllAsRead(@RequestHeader("X-User-Id") Long requesterId) {
        User requester = userService.getUserById(requesterId);
        if (requester == null || requester.getRole() != User.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
        }
        notificationService.markAllAsRead();
        Map<String, String> response = new HashMap<>();
        response.put("message", "All notifications marked as read");
        return response;
    }

    @DeleteMapping("/{notificationId}")
    public Map<String, String> deleteNotification(@PathVariable Long notificationId, @RequestHeader("X-User-Id") Long requesterId) {
        User requester = userService.getUserById(requesterId);
        if (requester == null || requester.getRole() != User.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
        }
        boolean deleted = notificationService.deleteNotification(notificationId);
        if (!deleted) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found");
        }
        Map<String, String> response = new HashMap<>();
        response.put("message", "Notification deleted successfully");
        return response;
    }
}
