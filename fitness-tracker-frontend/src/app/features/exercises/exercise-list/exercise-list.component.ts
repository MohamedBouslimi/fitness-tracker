import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ExerciseService } from '../../../core/services/exercise.service';
import { AuthService } from '../../../core/services/auth.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { EXERCISE_TYPES } from '../../../core/models/exercise.model';

@Component({
  selector: 'app-exercise-list',
  standalone: true,
  imports: [RouterLink, LoadingSpinnerComponent, ReactiveFormsModule],
  template: `
    <div class="exercise-list-page">
      <header class="page-header">
        <a routerLink="/workouts" class="back-link">
          <span class="material-icons">arrow_back</span>
          Back to Workouts
        </a>
        <h1>
          <span class="material-icons">fitness_center</span>
          Workout Exercises
        </h1>
        <p class="subtitle">Workout #{{ workoutId }}</p>
      </header>

      <!-- Add Exercise Form -->
      <div class="add-exercise-section card">
        <h3>Add Exercise</h3>
        <form [formGroup]="exerciseForm" (ngSubmit)="onAddExercise()" class="exercise-form">
          <div class="form-row">
            <div class="form-group">
              <label>Exercise</label>
              <select formControlName="name">
                @for (type of exerciseTypes; track type) {
                  <option [value]="type">{{ type }}</option>
                }
              </select>
            </div>
            <div class="form-group">
              <label>Sets</label>
              <input type="number" formControlName="sets" placeholder="3" min="1">
            </div>
            <div class="form-group">
              <label>Reps</label>
              <input type="number" formControlName="reps" placeholder="12" min="1">
            </div>
            <div class="form-group">
              <label>Weight (kg)</label>
              <input type="number" formControlName="weight" placeholder="20" min="0" step="0.5">
            </div>
            <button type="submit" class="btn btn-primary" [disabled]="exerciseForm.invalid || adding()">
              <span class="material-icons">add</span>
              Add
            </button>
          </div>
        </form>
      </div>

      @if (loading()) {
        <app-loading-spinner message="Loading exercises..." />
      } @else if (exercises().length === 0) {
        <div class="empty-state card">
          <span class="material-icons">fitness_center</span>
          <h3>No Exercises Added</h3>
          <p>Add exercises to this workout using the form above.</p>
        </div>
      } @else {
        <div class="exercises-list">
          @for (exercise of exercises(); track exercise.id; let i = $index) {
            <div class="exercise-card card">
              <div class="exercise-number">{{ i + 1 }}</div>
              <div class="exercise-info">
                <h4>{{ exercise.name }}</h4>
                <div class="exercise-details">
                  <span class="detail">
                    <span class="material-icons">repeat</span>
                    {{ exercise.sets }} sets
                  </span>
                  <span class="detail">
                    <span class="material-icons">fitness_center</span>
                    {{ exercise.reps }} reps
                  </span>
                  @if (exercise.weight) {
                    <span class="detail">
                      <span class="material-icons">monitor_weight</span>
                      {{ exercise.weight }} kg
                    </span>
                  }
                  @if (exercise.duration) {
                    <span class="detail">
                      <span class="material-icons">schedule</span>
                      {{ exercise.duration }} min
                    </span>
                  }
                </div>
              </div>
              @if (authService.canAssignWorkouts()) {
                <button class="delete-btn" (click)="deleteExercise(exercise.id!)" title="Remove exercise">
                  <span class="material-icons">close</span>
                </button>
              }
            </div>
          }
        </div>

        <div class="summary card">
          <h3>Workout Summary</h3>
          <div class="summary-stats">
            <div class="summary-stat">
              <span class="value">{{ exercises().length }}</span>
              <span class="label">Exercises</span>
            </div>
            <div class="summary-stat">
              <span class="value">{{ totalSets() }}</span>
              <span class="label">Total Sets</span>
            </div>
            <div class="summary-stat">
              <span class="value">{{ totalReps() }}</span>
              <span class="label">Total Reps</span>
            </div>
            <div class="summary-stat">
              <span class="value">{{ totalVolume() }} kg</span>
              <span class="label">Total Volume</span>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .exercise-list-page {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .page-header {
      .back-link {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        color: var(--text-secondary);
        font-size: 0.875rem;
        margin-bottom: 1rem;
        transition: color 0.2s;

        &:hover {
          color: var(--primary-color);
        }
      }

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
      }
    }

    .add-exercise-section {
      h3 {
        margin-bottom: 1rem;
        font-size: 1rem;
        color: var(--text-secondary);
      }
    }

    .exercise-form .form-row {
      display: flex;
      gap: 1rem;
      align-items: flex-end;
      flex-wrap: wrap;

      .form-group {
        flex: 1;
        min-width: 100px;
        margin-bottom: 0;

        label {
          font-size: 0.8rem;
        }

        input, select {
          padding: 0.625rem;
          font-size: 0.9rem;
        }
      }

      button {
        flex-shrink: 0;
        height: 42px;
      }
    }

    .exercises-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .exercise-card {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
    }

    .exercise-number {
      width: 36px;
      height: 36px;
      background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
      flex-shrink: 0;
    }

    .exercise-info {
      flex: 1;

      h4 {
        font-size: 1rem;
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: 0.25rem;
      }
    }

    .exercise-details {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .detail {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      font-size: 0.85rem;
      color: var(--text-secondary);

      .material-icons {
        font-size: 1rem;
        color: var(--primary-light);
      }
    }

    .delete-btn {
      width: 32px;
      height: 32px;
      border: none;
      background: none;
      color: var(--text-secondary);
      border-radius: var(--radius-sm);
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        background: rgba(239, 68, 68, 0.1);
        color: var(--danger-color);
      }
    }

    .summary {
      h3 {
        margin-bottom: 1rem;
        font-size: 1.125rem;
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
        font-size: 0.8rem;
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
      }
    }
  `]
})
export class ExerciseListComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);
  private exerciseService = inject(ExerciseService);
  authService = inject(AuthService);

  workoutId = 0;
  exercises = this.exerciseService.exercises;
  loading = this.exerciseService.loading;
  adding = signal(false);
  exerciseTypes = EXERCISE_TYPES;

  exerciseForm: FormGroup = this.fb.group({
    name: ['Bench Press', Validators.required],
    sets: [3, [Validators.required, Validators.min(1)]],
    reps: [12, [Validators.required, Validators.min(1)]],
    weight: [0]
  });

  totalSets = () => this.exercises().reduce((sum, e) => sum + e.sets, 0);
  totalReps = () => this.exercises().reduce((sum, e) => sum + (e.sets * e.reps), 0);
  totalVolume = () => this.exercises().reduce((sum, e) => sum + (e.sets * e.reps * e.weight), 0);

  ngOnInit() {
    this.workoutId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.workoutId) {
      this.exerciseService.getExercisesByWorkout(this.workoutId).subscribe();
    }
  }

  onAddExercise() {
    if (this.exerciseForm.invalid || !this.workoutId) return;

    this.adding.set(true);
    const exercise = {
      ...this.exerciseForm.value,
      sets: Number(this.exerciseForm.value.sets),
      reps: Number(this.exerciseForm.value.reps),
      weight: Number(this.exerciseForm.value.weight) || 0
    };

    this.exerciseService.addExercise(this.workoutId, exercise).subscribe({
      next: () => {
        this.adding.set(false);
        this.exerciseForm.patchValue({ sets: 3, reps: 12, weight: 0 });
      },
      error: () => this.adding.set(false)
    });
  }

  deleteExercise(exerciseId: number) {
    if (confirm('Remove this exercise?')) {
      this.exerciseService.deleteExercise(exerciseId).subscribe();
    }
  }
}
