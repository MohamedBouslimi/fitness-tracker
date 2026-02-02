import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { WorkoutService } from '../../../core/services/workout.service';
import { AuthService } from '../../../core/services/auth.service';
import { WORKOUT_TYPES } from '../../../core/models/workout.model';

@Component({
  selector: 'app-workout-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="workout-form-page">
      <header class="page-header">
        <a routerLink="/workouts" class="back-link">
          <span class="material-icons">arrow_back</span>
          Back to Workouts
        </a>
        <h1>
          <span class="material-icons">add_circle</span>
          Log New Workout
        </h1>
        <p class="subtitle">Record your fitness activity</p>
      </header>

      <form [formGroup]="workoutForm" (ngSubmit)="onSubmit()" class="card workout-form">
        <div class="form-group">
          <label for="type">Workout Type *</label>
          <select id="type" formControlName="type">
            <option value="">Select workout type</option>
            @for (type of workoutTypes; track type) {
              <option [value]="type">{{ type }}</option>
            }
          </select>
          @if (workoutForm.get('type')?.touched && workoutForm.get('type')?.errors?.['required']) {
            <span class="error-message">Please select a workout type</span>
          }
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="duration">Duration (minutes) *</label>
            <input 
              type="number" 
              id="duration" 
              formControlName="duration" 
              placeholder="e.g., 30"
              min="1"
            >
            @if (workoutForm.get('duration')?.touched && workoutForm.get('duration')?.errors?.['required']) {
              <span class="error-message">Duration is required</span>
            }
            @if (workoutForm.get('duration')?.errors?.['min']) {
              <span class="error-message">Duration must be at least 1 minute</span>
            }
          </div>

          <div class="form-group">
            <label for="calories">Calories Burned *</label>
            <input 
              type="number" 
              id="calories" 
              formControlName="calories" 
              placeholder="e.g., 200"
              min="0"
            >
            @if (workoutForm.get('calories')?.touched && workoutForm.get('calories')?.errors?.['required']) {
              <span class="error-message">Calories is required</span>
            }
            @if (workoutForm.get('calories')?.errors?.['min']) {
              <span class="error-message">Calories must be 0 or more</span>
            }
          </div>
        </div>

        <div class="form-group">
          <label for="date">Date *</label>
          <input 
            type="date" 
            id="date" 
            formControlName="date"
          >
          @if (workoutForm.get('date')?.touched && workoutForm.get('date')?.errors?.['required']) {
            <span class="error-message">Date is required</span>
          }
        </div>

        <div class="form-actions">
          <a routerLink="/workouts" class="btn btn-secondary">Cancel</a>
          <button type="submit" class="btn btn-success" [disabled]="workoutForm.invalid || submitting()">
            @if (submitting()) {
              <span class="material-icons spinning">sync</span>
              Saving...
            } @else {
              <span class="material-icons">check</span>
              Log Workout
            }
          </button>
        </div>
      </form>

      <div class="tips card">
        <h3>
          <span class="material-icons">lightbulb</span>
          Quick Tips
        </h3>
        <ul>
          <li>Track all your workouts consistently for better insights</li>
          <li>Estimate calories based on workout intensity</li>
          <li>Include warm-up and cool-down in your duration</li>
        </ul>
      </div>
    </div>
  `,
  styles: [`
    .workout-form-page {
      max-width: 600px;
      margin: 0 auto;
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

        .material-icons {
          font-size: 1.25rem;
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
        font-size: 1rem;
      }
    }

    .workout-form {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;

      @media (max-width: 500px) {
        grid-template-columns: 1fr;
      }
    }

    .error-message {
      display: block;
      color: var(--danger-color);
      font-size: 0.8rem;
      margin-top: 0.25rem;
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      padding-top: 1rem;
      border-top: 1px solid var(--border-color);
    }

    .spinning {
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .tips {
      background: linear-gradient(135deg, rgba(99, 102, 241, 0.05), rgba(16, 185, 129, 0.05));

      h3 {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 1rem;
        color: var(--text-primary);

        .material-icons {
          color: var(--accent-color);
        }
      }

      ul {
        padding-left: 1.5rem;
        color: var(--text-secondary);
        
        li {
          margin-bottom: 0.5rem;
        }
      }
    }
  `]
})
export class WorkoutFormComponent {
  private fb = inject(FormBuilder);
  private workoutService = inject(WorkoutService);
  private authService = inject(AuthService);
  private router = inject(Router);

  workoutTypes = WORKOUT_TYPES;
  submitting = signal(false);

  workoutForm: FormGroup = this.fb.group({
    type: ['', Validators.required],
    duration: ['', [Validators.required, Validators.min(1)]],
    calories: ['', [Validators.required, Validators.min(0)]],
    date: [this.getTodayDate(), Validators.required]
  });

  onSubmit() {
    if (this.workoutForm.invalid) return;

    const userId = this.authService.currentUser()?.id;
    if (!userId) {
      this.router.navigate(['/login']);
      return;
    }

    this.submitting.set(true);
    const workout = {
      ...this.workoutForm.value,
      userId: userId,
      duration: Number(this.workoutForm.value.duration),
      calories: Number(this.workoutForm.value.calories)
    };

    this.workoutService.addWorkout(workout).subscribe({
      next: () => {
        this.router.navigate(['/workouts']);
      },
      error: (err) => {
        console.error('Error adding workout:', err);
        this.submitting.set(false);
      }
    });
  }

  private getTodayDate(): string {
    return new Date().toISOString().split('T')[0];
  }
}
