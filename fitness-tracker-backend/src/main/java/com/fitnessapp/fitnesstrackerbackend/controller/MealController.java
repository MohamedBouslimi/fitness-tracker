package com.fitnessapp.fitnesstrackerbackend.controller;

import com.fitnessapp.fitnesstrackerbackend.entity.Meal;
import com.fitnessapp.fitnesstrackerbackend.service.MealService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.beans.factory.annotation.Autowired;
import com.fitnessapp.fitnesstrackerbackend.service.UserService;

import java.util.List;

@RestController
@RequestMapping("/api/meals")
public class MealController {
    private final MealService mealService;
    private final UserService userService;

    @Autowired
    public MealController(MealService mealService, UserService userService) {
        this.mealService = mealService;
        this.userService = userService;
    }

    @PostMapping("/user/{userId}")
    public Meal addMeal(@PathVariable Long userId, @RequestBody Meal meal, @RequestHeader("X-User-Id") Long requesterId) {
        var user = userService.getUserById(requesterId);
        if (user == null) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User not found");
        if (!user.getId().equals(userId) && user.getRole() != com.fitnessapp.fitnesstrackerbackend.entity.User.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed");
        }
        return mealService.addMeal(userId, meal);
    }

    @GetMapping("/user/{userId}")
    public List<Meal> getMealsByUser(@PathVariable Long userId, @RequestHeader("X-User-Id") Long requesterId) {
        var user = userService.getUserById(requesterId);
        if (user == null) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User not found");
        if (!user.getId().equals(userId) && user.getRole() != com.fitnessapp.fitnesstrackerbackend.entity.User.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed");
        }
        return mealService.getMealsByUser(userId);
    }

    @GetMapping("/user/{userId}/calories")
    public Integer getDailyCalories(@PathVariable Long userId, @RequestParam String date, @RequestHeader("X-User-Id") Long requesterId) {
        var user = userService.getUserById(requesterId);
        if (user == null) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User not found");
        if (!user.getId().equals(userId) && user.getRole() != com.fitnessapp.fitnesstrackerbackend.entity.User.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed");
        }
        return mealService.getDailyCalories(userId, java.time.LocalDate.parse(date));
    }
}
