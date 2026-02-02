package com.fitnessapp.fitnesstrackerbackend.repository;

import com.fitnessapp.fitnesstrackerbackend.entity.Exercise;
import com.fitnessapp.fitnesstrackerbackend.entity.Workout;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ExerciseRepository extends JpaRepository<Exercise, Long> {
    List<Exercise> findByWorkout(Workout workout);
}
