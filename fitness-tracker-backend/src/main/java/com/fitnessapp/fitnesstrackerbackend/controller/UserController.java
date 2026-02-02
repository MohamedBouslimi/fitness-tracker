package com.fitnessapp.fitnesstrackerbackend.controller;

import com.fitnessapp.fitnesstrackerbackend.entity.User;
import com.fitnessapp.fitnesstrackerbackend.service.UserService;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import java.util.Date;
import java.util.HashMap;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping
    public User createUser(@RequestBody User user) {
        return userService.createUser(user);
    }

    @GetMapping
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    @GetMapping("/{id}")
    public User getUserById(@PathVariable Long id) {
        User user = userService.getUserById(id);
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }
        return user;
    }

    // --- Authentication endpoints ---
    @PostMapping("/register")
    public User register(@RequestBody User user) {
        return userService.register(user);
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody User user) {
        User loggedIn = userService.login(user);
        if (loggedIn == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        // Generate JWT token
        String jwtSecret = "mySecretKey123456"; // In production, use a secure key and store in config
        long expirationMs = 24 * 60 * 60 * 1000; // 24 hours
        String token = Jwts.builder()
                .setSubject(loggedIn.getId().toString())
                .claim("email", loggedIn.getEmail())
                .claim("role", loggedIn.getRole().toString())
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + expirationMs))
                .signWith(SignatureAlgorithm.HS256, jwtSecret.getBytes())
                .compact();
        Map<String, Object> response = new HashMap<>();
        response.put("user", loggedIn);
        response.put("token", token);
        return response;
    }

    // --- Trainer request endpoints ---
    @PostMapping("/{userId}/request-trainer")
    public User requestTrainer(@PathVariable Long userId, @RequestHeader("X-User-Id") Long requesterId) {
        if (!userId.equals(requesterId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Can only request trainer status for yourself");
        }
        User user = userService.requestTrainer(userId);
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot request trainer status");
        }
        return user;
    }

    @GetMapping("/trainer-requests")
    public List<User> getTrainerRequests(@RequestHeader("X-User-Id") Long requesterId) {
        User requester = userService.getUserById(requesterId);
        if (requester == null || requester.getRole() != User.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
        }
        return userService.getTrainerRequests();
    }

    @PostMapping("/{userId}/approve-trainer")
    public User approveTrainerRequest(@PathVariable Long userId, @RequestHeader("X-User-Id") Long requesterId) {
        User requester = userService.getUserById(requesterId);
        if (requester == null || requester.getRole() != User.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
        }
        User user = userService.approveTrainerRequest(userId);
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot approve trainer request");
        }
        return user;
    }

    // --- Trainer assignment endpoints ---
    @PostMapping("/{trainerId}/assign/{userId}")
    public User assignUserToTrainer(@PathVariable Long trainerId, @PathVariable Long userId, @RequestHeader("X-User-Id") Long requesterId) {
        User requester = userService.getUserById(requesterId);
        if (requester == null || requester.getRole() != User.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
        }
        User trainer = userService.assignUserToTrainer(trainerId, userId);
        if (trainer == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot assign user to trainer");
        }
        return trainer;
    }

    // --- Role management endpoints ---
    @PutMapping("/{userId}/role")
    public User setRole(@PathVariable Long userId, @RequestBody Map<String, String> body, @RequestHeader("X-User-Id") Long requesterId) {
        User requester = userService.getUserById(requesterId);
        if (requester == null || requester.getRole() != User.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
        }
        String roleStr = body.get("role");
        if (roleStr == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role is required");
        }
        User.Role role;
        try {
            role = User.Role.valueOf(roleStr);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid role");
        }
        User user = userService.setRole(userId, role);
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }
        return user;
    }

    @DeleteMapping("/{userId}")
    public Map<String, String> deleteUser(@PathVariable Long userId, @RequestHeader("X-User-Id") Long requesterId) {
        User requester = userService.getUserById(requesterId);
        if (requester == null || requester.getRole() != User.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
        }
        boolean deleted = userService.deleteUser(userId);
        if (!deleted) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }
        Map<String, String> response = new HashMap<>();
        response.put("message", "User deleted successfully");
        return response;
    }
}
