package com.fitnessapp.fitnesstrackerbackend.controller;

import com.fitnessapp.fitnesstrackerbackend.entity.Progress;
import com.fitnessapp.fitnesstrackerbackend.service.ProgressService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.beans.factory.annotation.Autowired;
import com.fitnessapp.fitnesstrackerbackend.service.UserService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {
    private final ProgressService progressService;
    private final UserService userService;

    @Autowired
    public ProgressController(ProgressService progressService, UserService userService) {
        this.progressService = progressService;
        this.userService = userService;
    }

    @PostMapping("/user/{userId}")
    public Progress addProgress(@PathVariable Long userId, @RequestBody Progress progress, @RequestHeader("X-User-Id") Long requesterId) {
        var user = userService.getUserById(requesterId);
        if (user == null) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User not found");
        if (!user.getId().equals(userId) && user.getRole() != com.fitnessapp.fitnesstrackerbackend.entity.User.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed");
        }
        return progressService.addProgress(userId, progress);
    }

    @GetMapping("/user/{userId}")
    public List<Progress> getProgressByUser(@PathVariable Long userId, @RequestHeader("X-User-Id") Long requesterId) {
        var user = userService.getUserById(requesterId);
        if (user == null) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User not found");
        if (!user.getId().equals(userId) && user.getRole() != com.fitnessapp.fitnesstrackerbackend.entity.User.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed");
        }
        return progressService.getProgressByUser(userId);
    }

    @GetMapping("/user/{userId}/aggregate")
    public Map<String, Double> aggregateProgress(@PathVariable Long userId, @RequestParam(required = false) String period, @RequestHeader("X-User-Id") Long requesterId) {
        var user = userService.getUserById(requesterId);
        if (user == null) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User not found");
        if (!user.getId().equals(userId) && user.getRole() != com.fitnessapp.fitnesstrackerbackend.entity.User.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed");
        }
        return progressService.aggregateProgress(userId, period);
    }
}
