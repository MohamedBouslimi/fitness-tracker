package com.fitnessapp.fitnesstrackerbackend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "app_user")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private String email;
    private String password; // New field for authentication
    @Enumerated(EnumType.STRING)
    private Role role; // New field for user role

    // Trainer request status
    private boolean trainerRequested = false;

    // For TRAINER: assigned users (comma-separated IDs for simplicity)
    private String assignedUserIds;

    public enum Role {
        USER, TRAINER, ADMIN
    }

    // Getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }
    public boolean isTrainerRequested() { return trainerRequested; }
    public void setTrainerRequested(boolean trainerRequested) { this.trainerRequested = trainerRequested; }
    public String getAssignedUserIds() { return assignedUserIds; }
    public void setAssignedUserIds(String assignedUserIds) { this.assignedUserIds = assignedUserIds; }
}
