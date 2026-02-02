package com.fitnessapp.fitnesstrackerbackend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Enumerated(EnumType.STRING)
    private NotificationType type;
    
    private String message;
    private Long relatedUserId; // The user who triggered the notification
    private LocalDateTime createdAt;
    private boolean isRead = false;

    public enum NotificationType {
        TRAINER_REQUEST
    }

    public Notification() {
        this.createdAt = LocalDateTime.now();
    }

    public Notification(NotificationType type, String message, Long relatedUserId) {
        this.type = type;
        this.message = message;
        this.relatedUserId = relatedUserId;
        this.createdAt = LocalDateTime.now();
    }

    // Getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public NotificationType getType() { return type; }
    public void setType(NotificationType type) { this.type = type; }
    
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    
    public Long getRelatedUserId() { return relatedUserId; }
    public void setRelatedUserId(Long relatedUserId) { this.relatedUserId = relatedUserId; }
    
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    
    public boolean isRead() { return isRead; }
    public void setRead(boolean read) { isRead = read; }
}
