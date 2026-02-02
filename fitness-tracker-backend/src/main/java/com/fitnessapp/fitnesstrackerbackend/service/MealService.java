package com.fitnessapp.fitnesstrackerbackend.service;

import com.fitnessapp.fitnesstrackerbackend.entity.Meal;
import com.fitnessapp.fitnesstrackerbackend.repository.MealRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;

@Service
public class MealService {
    private final MealRepository mealRepository;

    public MealService(MealRepository mealRepository) {
        this.mealRepository = mealRepository;
    }

    public Meal addMeal(Long userId, Meal meal) {
        meal.setUserId(userId);
        return mealRepository.save(meal);
    }

    public List<Meal> getMealsByUser(Long userId) {
        return mealRepository.findByUserId(userId);
    }

    public Integer getDailyCalories(Long userId, LocalDate date) {
        return mealRepository.findByUserIdAndDate(userId, date).stream()
            .mapToInt(m -> m.getCalories() != null ? m.getCalories() : 0)
            .sum();
    }
}
