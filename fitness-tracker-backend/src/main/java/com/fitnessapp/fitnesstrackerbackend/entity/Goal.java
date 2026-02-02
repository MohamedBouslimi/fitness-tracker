package com.fitnessapp.fitnesstrackerbackend.entity;

import jakarta.persistence.*;

@Entity
public class Goal {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long userId;
    private Double targetWeight;
    private Integer workoutsPerWeek;
    @Enumerated(EnumType.STRING)
    private Status status;

    public enum Status {
        IN_PROGRESS, ACHIEVED
    }

    // Getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public Double getTargetWeight() { return targetWeight; }
    public void setTargetWeight(Double targetWeight) { this.targetWeight = targetWeight; }
    public Integer getWorkoutsPerWeek() { return workoutsPerWeek; }
    public void setWorkoutsPerWeek(Integer workoutsPerWeek) { this.workoutsPerWeek = workoutsPerWeek; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
}
