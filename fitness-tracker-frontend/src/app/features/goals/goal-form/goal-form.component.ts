import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { GoalService } from '../../../core/services/goal.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-goal-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="goal-form-page">
      <header class="page-header">
        <a routerLink="/goals" class="back-link">
          <span class="material-icons">arrow_back</span>
          Back to Goals
        </a>
        <h1>Create New Goal</h1>
        <p class="subtitle">Set a target to work towards</p>
      </header>

      <form [formGroup]="goalForm" (ngSubmit)="onSubmit()" class="card goal-form">
        <div class="form-group">
          <label for="targetWeight">Target Weight (kg) *</label>
          <div class="input-with-icon">
            <span class="material-icons">monitor_weight</span>
            <input 
              type="number" 
              id="targetWeight" 
              formControlName="targetWeight" 
              placeholder="e.g., 70"
              step="0.1"
              min="30"
            >
          </div>
          @if (goalForm.get('targetWeight')?.touched && goalForm.get('targetWeight')?.errors?.['required']) {
            <span class="error-message">Target weight is required</span>
          }
        </div>

        <div class="form-group">
          <label for="workoutsPerWeek">Workouts per Week *</label>
          <div class="input-with-icon">
            <span class="material-icons">fitness_center</span>
            <input 
              type="number" 
              id="workoutsPerWeek" 
              formControlName="workoutsPerWeek" 
              placeholder="e.g., 4"
              min="1"
              max="7"
            >
          </div>
          @if (goalForm.get('workoutsPerWeek')?.touched && goalForm.get('workoutsPerWeek')?.errors?.['required']) {
            <span class="error-message">Workouts per week is required</span>
          }
          @if (goalForm.get('workoutsPerWeek')?.errors?.['max']) {
            <span class="error-message">Maximum 7 workouts per week</span>
          }
        </div>

        <div class="form-actions">
          <a routerLink="/goals" class="btn btn-secondary">Cancel</a>
          <button type="submit" class="btn btn-success" [disabled]="goalForm.invalid || submitting()">
            @if (submitting()) {
              <span class="material-icons spinning">sync</span>
              Creating...
            } @else {
              <span class="material-icons">flag</span>
              Create Goal
            }
          </button>
        </div>
      </form>

      <div class="tips card">
        <h3>
          <span class="material-icons">tips_and_updates</span>
          Goal Setting Tips
        </h3>
        <ul>
          <li>Set realistic and achievable targets</li>
          <li>Start with 3-4 workouts per week if you're new</li>
          <li>Aim for 0.5-1kg weight loss/gain per week for healthy progress</li>
          <li>Track your progress regularly to stay motivated</li>
        </ul>
      </div>
    </div>
  `,
  styles: [`
    .goal-form-page {
      max-width: 500px;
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
      }

      h1 {
        font-size: 2rem;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 0.25rem;
      }

      .subtitle {
        color: var(--text-secondary);
      }
    }

    .goal-form {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .input-with-icon {
      position: relative;

      .material-icons {
        position: absolute;
        left: 1rem;
        top: 50%;
        transform: translateY(-50%);
        color: var(--text-secondary);
      }

      input {
        padding-left: 3rem;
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
      background: linear-gradient(135deg, rgba(245, 158, 11, 0.05), transparent);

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
export class GoalFormComponent {
  private fb = inject(FormBuilder);
  private goalService = inject(GoalService);
  private authService = inject(AuthService);
  private router = inject(Router);

  submitting = signal(false);

  goalForm: FormGroup = this.fb.group({
    targetWeight: ['', [Validators.required, Validators.min(30)]],
    workoutsPerWeek: ['', [Validators.required, Validators.min(1), Validators.max(7)]]
  });

  onSubmit() {
    if (this.goalForm.invalid) return;

    const userId = this.authService.getUserId();
    if (!userId) return;

    this.submitting.set(true);
    const goal = {
      ...this.goalForm.value,
      userId,
      targetWeight: Number(this.goalForm.value.targetWeight),
      workoutsPerWeek: Number(this.goalForm.value.workoutsPerWeek),
      status: 'IN_PROGRESS' as const
    };

    this.goalService.addGoal(userId, goal).subscribe({
      next: () => this.router.navigate(['/goals']),
      error: () => this.submitting.set(false)
    });
  }
}
