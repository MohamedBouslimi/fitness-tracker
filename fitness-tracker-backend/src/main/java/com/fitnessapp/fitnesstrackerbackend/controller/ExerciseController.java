package com.fitnessapp.fitnesstrackerbackend.controller;

import com.fitnessapp.fitnesstrackerbackend.entity.Exercise;
import com.fitnessapp.fitnesstrackerbackend.service.ExerciseService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/exercises")
public class ExerciseController {
    private final ExerciseService exerciseService;

    public ExerciseController(ExerciseService exerciseService) {
        this.exerciseService = exerciseService;
    }

    @PostMapping("/workout/{workoutId}")
    public Exercise addExercise(@PathVariable Long workoutId, @RequestBody Exercise exercise, @RequestHeader("X-User-Id") Long userId) {
        // Only allow if user is the owner of the workout or is TRAINER/ADMIN
        if (!exerciseService.canModifyWorkout(userId, workoutId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed");
        }
        return exerciseService.addExercise(workoutId, exercise);
    }

    @GetMapping("/workout/{workoutId}")
    public List<Exercise> getExercisesByWorkout(@PathVariable Long workoutId, @RequestHeader("X-User-Id") Long userId) {
        if (!exerciseService.canViewWorkout(userId, workoutId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed");
        }
        return exerciseService.getExercisesByWorkout(workoutId);
    }
}
