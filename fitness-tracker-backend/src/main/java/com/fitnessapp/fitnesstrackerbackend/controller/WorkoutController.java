package com.fitnessapp.fitnesstrackerbackend.controller;

import com.fitnessapp.fitnesstrackerbackend.entity.Workout;
import com.fitnessapp.fitnesstrackerbackend.service.WorkoutService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.beans.factory.annotation.Autowired;
import com.fitnessapp.fitnesstrackerbackend.service.UserService;

import java.util.List;

@RestController
@RequestMapping("/api/workouts")
public class WorkoutController {
    private final WorkoutService workoutService;
    private final UserService userService;

    @Autowired
    public WorkoutController(WorkoutService workoutService, UserService userService) {
        this.workoutService = workoutService;
        this.userService = userService;
    }

    @PostMapping
    public Workout addWorkout(@RequestBody Workout workout, @RequestHeader("X-User-Id") Long userId) {
        var user = userService.getUserById(userId);
        if (user == null) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User not found");
        if (!user.getId().equals(workout.getUserId()) && user.getRole() != com.fitnessapp.fitnesstrackerbackend.entity.User.Role.TRAINER && user.getRole() != com.fitnessapp.fitnesstrackerbackend.entity.User.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed");
        }
        return workoutService.addWorkout(workout);
    }

    @GetMapping("/user/{userId}")
    public List<Workout> getWorkoutsByUser(@PathVariable Long userId, @RequestHeader("X-User-Id") Long requesterId) {
        var user = userService.getUserById(requesterId);
        if (user == null) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User not found");
        if (!user.getId().equals(userId)) {
            if (user.getRole() == com.fitnessapp.fitnesstrackerbackend.entity.User.Role.TRAINER) {
                // Only allow if this user is assigned to the trainer
                if (!userService.isUserAssignedToTrainer(user.getId(), userId)) {
                    throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed");
                }
            } else if (user.getRole() != com.fitnessapp.fitnesstrackerbackend.entity.User.Role.ADMIN) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed");
            }
        }
        return workoutService.getWorkoutsByUser(userId);
    }
}
