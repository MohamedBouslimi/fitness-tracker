package com.fitnessapp.fitnesstrackerbackend.repository;

import com.fitnessapp.fitnesstrackerbackend.entity.Progress;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface ProgressRepository extends JpaRepository<Progress, Long> {
    List<Progress> findByUserId(Long userId);
    List<Progress> findByUserIdAndDateBetween(Long userId, LocalDate start, LocalDate end);
}
