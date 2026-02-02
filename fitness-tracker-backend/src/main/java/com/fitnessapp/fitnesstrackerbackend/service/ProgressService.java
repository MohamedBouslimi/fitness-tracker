package com.fitnessapp.fitnesstrackerbackend.service;

import com.fitnessapp.fitnesstrackerbackend.entity.Progress;
import com.fitnessapp.fitnesstrackerbackend.repository.ProgressRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ProgressService {
    private final ProgressRepository progressRepository;

    public ProgressService(ProgressRepository progressRepository) {
        this.progressRepository = progressRepository;
    }

    public Progress addProgress(Long userId, Progress progress) {
        progress.setUserId(userId);
        return progressRepository.save(progress);
    }

    public List<Progress> getProgressByUser(Long userId) {
        return progressRepository.findByUserId(userId);
    }

    public Map<String, Double> aggregateProgress(Long userId, String period) {
        List<Progress> entries = progressRepository.findByUserId(userId);
        final String aggPeriod = (period == null) ? "weekly" : period;
        return entries.stream().collect(Collectors.groupingBy(
            p -> aggPeriod.equals("monthly") ? p.getDate().getYear() + "-" + p.getDate().getMonthValue() :
                p.getDate().getYear() + "-W" + p.getDate().get(java.time.temporal.IsoFields.WEEK_OF_WEEK_BASED_YEAR),
            Collectors.averagingDouble(p -> p.getWeight() != null ? p.getWeight() : 0.0)
        ));
    }
}
