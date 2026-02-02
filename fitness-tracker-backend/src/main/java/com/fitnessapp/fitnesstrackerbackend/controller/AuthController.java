package com.fitnessapp.fitnesstrackerbackend.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @PostMapping("/validate")
    public ResponseEntity<?> validateToken() {
        // In a real app, you would check the JWT token validity here
        // For now, just return 200 OK (the interceptor will have already checked the token)
        return ResponseEntity.ok().build();
    }
}
