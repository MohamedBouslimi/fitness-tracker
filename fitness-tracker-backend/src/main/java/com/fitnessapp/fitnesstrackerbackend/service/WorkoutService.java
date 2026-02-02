package com.fitnessapp.fitnesstrackerbackend.service;

import com.fitnessapp.fitnesstrackerbackend.entity.Workout;
import com.fitnessapp.fitnesstrackerbackend.repository.WorkoutRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class WorkoutService {
    private final WorkoutRepository workoutRepository;

    public WorkoutService(WorkoutRepository workoutRepository) {
        this.workoutRepository = workoutRepository;
    }

    public Workout addWorkout(Workout workout) {
        return workoutRepository.save(workout);
    }

    public List<Workout> getWorkoutsByUser(Long userId) {
        return workoutRepository.findByUserId(userId);
    }

    public DashboardSummary getDashboardSummary(Long userId) {
        List<Workout> workouts = workoutRepository.findByUserId(userId);
        int totalWorkouts = workouts.size();
        int totalCalories = workouts.stream().mapToInt(w -> w.getCalories() != null ? w.getCalories() : 0).sum();
        int totalDuration = workouts.stream().mapToInt(w -> w.getDuration() != null ? w.getDuration() : 0).sum();
        Map<String, Integer> workoutsByType = workouts.stream()
            .collect(Collectors.groupingBy(Workout::getType, Collectors.summingInt(w -> 1)));
        return new DashboardSummary(totalWorkouts, totalCalories, totalDuration, workoutsByType);
    }

    public static class DashboardSummary {
        private int totalWorkouts;
        private int totalCalories;
        private int totalDuration;
        private Map<String, Integer> workoutsByType;

        public DashboardSummary(int totalWorkouts, int totalCalories, int totalDuration, Map<String, Integer> workoutsByType) {
            this.totalWorkouts = totalWorkouts;
            this.totalCalories = totalCalories;
            this.totalDuration = totalDuration;
            this.workoutsByType = workoutsByType;
        }

        public int getTotalWorkouts() { return totalWorkouts; }
        public int getTotalCalories() { return totalCalories; }
        public int getTotalDuration() { return totalDuration; }
        public Map<String, Integer> getWorkoutsByType() { return workoutsByType; }
    }
}
