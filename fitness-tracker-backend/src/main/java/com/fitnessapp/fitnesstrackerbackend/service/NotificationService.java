package com.fitnessapp.fitnesstrackerbackend.service;

import com.fitnessapp.fitnesstrackerbackend.entity.Notification;
import com.fitnessapp.fitnesstrackerbackend.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class NotificationService {
    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public Notification createNotification(Notification.NotificationType type, String message, Long relatedUserId) {
        Notification notification = new Notification(type, message, relatedUserId);
        return notificationRepository.save(notification);
    }

    public List<Notification> getUnreadNotifications() {
        return notificationRepository.findByIsReadFalseOrderByCreatedAtDesc();
    }

    public List<Notification> getAllNotifications() {
        return notificationRepository.findAllByOrderByCreatedAtDesc();
    }

    public long getUnreadCount() {
        return notificationRepository.countByIsReadFalse();
    }

    public Notification markAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId).orElse(null);
        if (notification != null) {
            notification.setRead(true);
            return notificationRepository.save(notification);
        }
        return null;
    }

    public void markAllAsRead() {
        List<Notification> unread = getUnreadNotifications();
        for (Notification notification : unread) {
            notification.setRead(true);
            notificationRepository.save(notification);
        }
    }

    public boolean deleteNotification(Long notificationId) {
        if (notificationRepository.existsById(notificationId)) {
            notificationRepository.deleteById(notificationId);
            return true;
        }
        return false;
    }

    public void deleteNotificationByRelatedUserId(Long userId) {
        List<Notification> notifications = notificationRepository.findAll().stream()
            .filter(n -> n.getRelatedUserId() != null && n.getRelatedUserId().equals(userId))
            .toList();
        notificationRepository.deleteAll(notifications);
    }
}
