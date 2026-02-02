package com.fitnessapp.fitnesstrackerbackend.service;

import com.fitnessapp.fitnesstrackerbackend.entity.Goal;
import com.fitnessapp.fitnesstrackerbackend.repository.GoalRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class GoalService {
    private final GoalRepository goalRepository;

    public GoalService(GoalRepository goalRepository) {
        this.goalRepository = goalRepository;
    }

    public Goal addGoal(Long userId, Goal goal) {
        goal.setUserId(userId);
        if (goal.getStatus() == null) goal.setStatus(Goal.Status.IN_PROGRESS);
        return goalRepository.save(goal);
    }

    public List<Goal> getGoalsByUser(Long userId) {
        return goalRepository.findByUserId(userId);
    }
}
