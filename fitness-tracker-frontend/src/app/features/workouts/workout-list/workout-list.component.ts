import { Component, OnInit, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WorkoutService } from '../../../core/services/workout.service';
import { AuthService } from '../../../core/services/auth.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-workout-list',
  standalone: true,
  imports: [RouterLink, LoadingSpinnerComponent, DatePipe],
  template: `
    <div class="workout-list-page">
      <header class="page-header">
        <div class="header-content">
          <h1>
            <span class="material-icons">fitness_center</span>
            Workouts
          </h1>
          <p class="subtitle">Your workout history</p>
        </div>
        <a routerLink="/workouts/add" class="btn btn-primary">
          <span class="material-icons">add</span>
          Log Workout
        </a>
      </header>

      @if (loading()) {
        <app-loading-spinner message="Loading workouts..." />
      } @else if (workouts().length === 0) {
        <div class="empty-state card">
          <span class="material-icons">fitness_center</span>
          <h3>No Workouts Yet</h3>
          <p>Start tracking your fitness journey by logging your first workout!</p>
          <a routerLink="/workouts/add" class="btn btn-primary">
            <span class="material-icons">add</span>
            Log Your First Workout
          </a>
        </div>
      } @else {
        <div class="workouts-grid">
          @for (workout of workouts(); track workout.id) {
            <div class="workout-card card">
              <div class="workout-header">
                <div class="workout-type">
                  <span class="material-icons">{{ getWorkoutIcon(workout.type) }}</span>
                  <span>{{ workout.type }}</span>
                </div>
                <span class="workout-date">{{ workout.date | date:'mediumDate' }}</span>
              </div>
              <div class="workout-stats">
                <div class="stat">
                  <span class="material-icons">schedule</span>
                  <span class="stat-value">{{ workout.duration }} min</span>
                </div>
                <div class="stat">
                  <span class="material-icons">local_fire_department</span>
                  <span class="stat-value">{{ workout.calories }} cal</span>
                </div>
              </div>
              <div class="workout-actions">
                <a [routerLink]="['/workouts', workout.id, 'exercises']" class="btn btn-secondary btn-sm">
                  <span class="material-icons">list</span>
                  Exercises
                </a>
                @if (authService.canAssignWorkouts()) {
                  <button class="btn btn-danger btn-sm" (click)="deleteWorkout(workout.id!)">
                    <span class="material-icons">delete</span>
                  </button>
                }
              </div>
            </div>
          }
        </div>

        <div class="summary-section card">
          <h3>Summary</h3>
          <div class="summary-stats">
            <div class="summary-stat">
              <span class="value">{{ totalWorkouts() }}</span>
              <span class="label">Total Workouts</span>
            </div>
            <div class="summary-stat">
              <span class="value">{{ totalDuration() }} min</span>
              <span class="label">Total Duration</span>
            </div>
            <div class="summary-stat">
              <span class="value">{{ totalCalories() }}</span>
              <span class="label">Calories Burned</span>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .workout-list-page {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;

      h1 {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 2rem;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 0.25rem;

        .material-icons {
          color: var(--primary-color);
        }
      }

      .subtitle {
        color: var(--text-secondary);
        font-size: 1rem;
      }
    }

    .workouts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 1rem;
    }

    .workout-card {
      transition: transform 0.2s ease, box-shadow 0.2s ease;

      &:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-md);
      }
    }

    .workout-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--border-color);
    }

    .workout-type {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 600;
      color: var(--primary-color);

      .material-icons {
        font-size: 1.5rem;
      }
    }

    .workout-date {
      font-size: 0.875rem;
      color: var(--text-secondary);
    }

    .workout-stats {
      display: flex;
      gap: 1.5rem;
      margin-bottom: 1rem;
    }

    .stat {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: var(--text-secondary);

      .material-icons {
        font-size: 1.25rem;
      }

      .stat-value {
        font-weight: 500;
        color: var(--text-primary);
      }
    }

    .workout-actions {
      display: flex;
      gap: 0.5rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border-color);
    }

    .btn-sm {
      padding: 0.375rem 0.75rem;
      font-size: 0.85rem;
    }

    .btn-danger {
      background: rgba(239, 68, 68, 0.1);
      color: var(--danger-color);
      border: 1px solid transparent;

      &:hover {
        background: var(--danger-color);
        color: white;
      }
    }

    .summary-section {
      h3 {
        margin-bottom: 1rem;
        font-size: 1.125rem;
        color: var(--text-primary);
      }
    }

    .summary-stats {
      display: flex;
      gap: 2rem;
      flex-wrap: wrap;
    }

    .summary-stat {
      display: flex;
      flex-direction: column;

      .value {
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--primary-color);
      }

      .label {
        font-size: 0.875rem;
        color: var(--text-secondary);
      }
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 3rem 2rem;
      gap: 1rem;

      .material-icons {
        font-size: 4rem;
        color: var(--text-secondary);
        opacity: 0.5;
      }

      h3 {
        font-size: 1.25rem;
        color: var(--text-primary);
      }

      p {
        color: var(--text-secondary);
        max-width: 400px;
      }
    }
  `]
})
export class WorkoutListComponent implements OnInit {
  private workoutService = inject(WorkoutService);
  authService = inject(AuthService);
  
  workouts = this.workoutService.workouts;
  loading = this.workoutService.loading;

  totalWorkouts = computed(() => this.workouts().length);
  totalDuration = computed(() => this.workouts().reduce((sum, w) => sum + w.duration, 0));
  totalCalories = computed(() => this.workouts().reduce((sum, w) => sum + w.calories, 0));

  ngOnInit() {
    const userId = this.authService.currentUser()?.id;
    if (userId) {
      this.workoutService.getWorkoutsByUser(userId).subscribe();
    }
  }

  deleteWorkout(workoutId: number) {
    if (confirm('Are you sure you want to delete this workout?')) {
      this.workoutService.deleteWorkout(workoutId).subscribe();
    }
  }

  getWorkoutIcon(type: string): string {
    const icons: { [key: string]: string } = {
      'Running': 'directions_run',
      'Cycling': 'directions_bike',
      'Swimming': 'pool',
      'Weight Training': 'fitness_center',
      'Yoga': 'self_improvement',
      'HIIT': 'bolt',
      'Walking': 'directions_walk',
      'Stretching': 'accessibility_new',
      'Boxing': 'sports_mma',
      'Dance': 'nightlife'
    };
    return icons[type] ?? 'sports';
  }
}
