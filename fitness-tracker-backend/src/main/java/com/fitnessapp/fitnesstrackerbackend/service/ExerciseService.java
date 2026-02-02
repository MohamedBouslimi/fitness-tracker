package com.fitnessapp.fitnesstrackerbackend.service;

import com.fitnessapp.fitnesstrackerbackend.entity.Exercise;
import com.fitnessapp.fitnesstrackerbackend.entity.User;
import com.fitnessapp.fitnesstrackerbackend.entity.Workout;
import com.fitnessapp.fitnesstrackerbackend.repository.ExerciseRepository;
import com.fitnessapp.fitnesstrackerbackend.repository.UserRepository;
import com.fitnessapp.fitnesstrackerbackend.repository.WorkoutRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ExerciseService {
    private final ExerciseRepository exerciseRepository;
    private final WorkoutRepository workoutRepository;
    private final UserRepository userRepository;

    public ExerciseService(ExerciseRepository exerciseRepository, WorkoutRepository workoutRepository, UserRepository userRepository) {
        this.exerciseRepository = exerciseRepository;
        this.workoutRepository = workoutRepository;
        this.userRepository = userRepository;
    }

    public Exercise addExercise(Long workoutId, Exercise exercise) {
        Workout workout = workoutRepository.findById(workoutId).orElseThrow();
        exercise.setWorkout(workout);
        return exerciseRepository.save(exercise);
    }

    public List<Exercise> getExercisesByWorkout(Long workoutId) {
        Workout workout = workoutRepository.findById(workoutId).orElseThrow();
        return exerciseRepository.findByWorkout(workout);
    }

    public boolean canModifyWorkout(Long userId, Long workoutId) {
        var workout = workoutRepository.findById(workoutId).orElse(null);
        if (workout == null) return false;
        var user = userRepository.findById(userId).orElse(null);
        if (user == null) return false;
        return workout.getUserId().equals(userId) || user.getRole() == User.Role.TRAINER || user.getRole() == User.Role.ADMIN;
    }

    public boolean canViewWorkout(Long userId, Long workoutId) {
        var workout = workoutRepository.findById(workoutId).orElse(null);
        if (workout == null) return false;
        var user = userRepository.findById(userId).orElse(null);
        if (user == null) return false;
        return workout.getUserId().equals(userId) || user.getRole() == User.Role.TRAINER || user.getRole() == User.Role.ADMIN;
    }
}
