package com.fitnessapp.fitnesstrackerbackend.controller;

import com.fitnessapp.fitnesstrackerbackend.entity.Goal;
import com.fitnessapp.fitnesstrackerbackend.service.GoalService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.beans.factory.annotation.Autowired;
import com.fitnessapp.fitnesstrackerbackend.service.UserService;

import java.util.List;

@RestController
@RequestMapping("/api/goals")
public class GoalController {
    private final GoalService goalService;
    private final UserService userService;

    @Autowired
    public GoalController(GoalService goalService, UserService userService) {
        this.goalService = goalService;
        this.userService = userService;
    }

    @PostMapping("/user/{userId}")
    public Goal addGoal(@PathVariable Long userId, @RequestBody Goal goal, @RequestHeader("X-User-Id") Long requesterId) {
        var user = userService.getUserById(requesterId);
        if (user == null) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User not found");
        if (!user.getId().equals(userId) && user.getRole() != com.fitnessapp.fitnesstrackerbackend.entity.User.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed");
        }
        return goalService.addGoal(userId, goal);
    }

    @GetMapping("/user/{userId}")
    public List<Goal> getGoalsByUser(@PathVariable Long userId, @RequestHeader("X-User-Id") Long requesterId) {
        var user = userService.getUserById(requesterId);
        if (user == null) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User not found");
        if (!user.getId().equals(userId) && user.getRole() != com.fitnessapp.fitnesstrackerbackend.entity.User.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed");
        }
        return goalService.getGoalsByUser(userId);
    }
}
