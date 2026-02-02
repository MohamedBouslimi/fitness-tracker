package com.fitnessapp.fitnesstrackerbackend.service;

import com.fitnessapp.fitnesstrackerbackend.entity.Notification;
import com.fitnessapp.fitnesstrackerbackend.entity.User;
import com.fitnessapp.fitnesstrackerbackend.repository.UserRepository;
import org.springframework.stereotype.Service;
import jakarta.annotation.PostConstruct;
import java.util.List;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public UserService(UserRepository userRepository, NotificationService notificationService) {
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    public User createUser(User user) {
        return userRepository.save(user);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User getUserById(Long id) {
        return userRepository.findById(id).orElse(null);
    }

    // --- Authentication logic ---
    public User register(User user) {
        // If user tries to register as TRAINER, give them USER role and mark as trainer requested
        if (user.getRole() == User.Role.TRAINER) {
            user.setRole(User.Role.USER);
            user.setTrainerRequested(true);
        } else if (user.getRole() == null) {
            // Default role is USER if not set
            user.setRole(User.Role.USER);
        }
        User savedUser = userRepository.save(user);
        
        // Create notification for admin if trainer was requested
        if (savedUser.isTrainerRequested()) {
            notificationService.createNotification(
                Notification.NotificationType.TRAINER_REQUEST,
                "New trainer approval request from " + savedUser.getName() + " (" + savedUser.getEmail() + ")",
                savedUser.getId()
            );
        }
        
        return savedUser;
    }

    public User login(User user) {
        // Simple login: match email and password
        return userRepository.findAll().stream()
            .filter(u -> u.getEmail().equals(user.getEmail()) && u.getPassword().equals(user.getPassword()))
            .findFirst()
            .orElse(null);
    }

    @PostConstruct
    public void ensureAdminUser() {
        if (userRepository.findByEmail("admin@admin.com").isEmpty()) {
            User admin = new User();
            admin.setName("Admin");
            admin.setEmail("admin@admin.com");
            admin.setPassword("admin123");
            admin.setRole(User.Role.ADMIN);
            userRepository.save(admin);
        }
    }

    // --- Trainer request logic ---
    public User requestTrainer(Long userId) {
        User user = getUserById(userId);
        if (user == null || user.getRole() != User.Role.USER) return null;
        user.setTrainerRequested(true);
        return userRepository.save(user);
    }

    public List<User> getTrainerRequests() {
        return userRepository.findByTrainerRequestedTrue();
    }

    public User approveTrainerRequest(Long userId) {
        User user = getUserById(userId);
        if (user == null || !user.isTrainerRequested()) return null;
        user.setRole(User.Role.TRAINER);
        user.setTrainerRequested(false);
        User savedUser = userRepository.save(user);
        
        // Remove notifications related to this user
        notificationService.deleteNotificationByRelatedUserId(userId);
        
        return savedUser;
    }

    public User assignUserToTrainer(Long trainerId, Long userId) {
        User trainer = getUserById(trainerId);
        User user = getUserById(userId);
        if (trainer == null || user == null || trainer.getRole() != User.Role.TRAINER) return null;
        String ids = trainer.getAssignedUserIds();
        if (ids == null || ids.isEmpty()) ids = userId.toString();
        else ids += "," + userId;
        trainer.setAssignedUserIds(ids);
        return userRepository.save(trainer);
    }

    public boolean isUserAssignedToTrainer(Long trainerId, Long userId) {
        User trainer = getUserById(trainerId);
        if (trainer == null || trainer.getAssignedUserIds() == null) return false;
        String[] ids = trainer.getAssignedUserIds().split(",");
        for (String id : ids) {
            if (id.equals(userId.toString())) return true;
        }
        return false;
    }

    public User setRole(Long userId, User.Role role) {
        User user = getUserById(userId);
        if (user == null) return null;
        user.setRole(role);
        if (role != User.Role.TRAINER) user.setAssignedUserIds(null);
        return userRepository.save(user);
    }

    public boolean deleteUser(Long userId) {
        User user = getUserById(userId);
        if (user == null) return false;
        
        // Remove notifications related to this user
        notificationService.deleteNotificationByRelatedUserId(userId);
        
        userRepository.delete(user);
        return true;
    }
}
