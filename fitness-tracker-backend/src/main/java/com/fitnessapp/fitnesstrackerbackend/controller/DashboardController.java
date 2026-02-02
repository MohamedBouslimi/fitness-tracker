package com.fitnessapp.fitnesstrackerbackend.controller;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import com.fitnessapp.fitnesstrackerbackend.service.WorkoutService;
import com.fitnessapp.fitnesstrackerbackend.service.UserService;
import com.fitnessapp.fitnesstrackerbackend.service.WorkoutService.DashboardSummary;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
    private final WorkoutService workoutService;
    private final UserService userService;

    public DashboardController(WorkoutService workoutService, UserService userService) {
        this.workoutService = workoutService;
        this.userService = userService;
    }

    @GetMapping("/{userId}")
    public DashboardSummary getDashboard(@PathVariable Long userId, @RequestHeader("X-User-Id") Long requesterId) {
        var user = userService.getUserById(requesterId);
        if (user == null) throw new RuntimeException("User not found");
        if (!user.getId().equals(userId)) {
            if (user.getRole() == com.fitnessapp.fitnesstrackerbackend.entity.User.Role.TRAINER) {
                if (!userService.isUserAssignedToTrainer(user.getId(), userId)) {
                    throw new RuntimeException("Not allowed");
                }
            } else if (user.getRole() != com.fitnessapp.fitnesstrackerbackend.entity.User.Role.ADMIN) {
                throw new RuntimeException("Not allowed");
            }
        }
        return workoutService.getDashboardSummary(userId);
    }
}
