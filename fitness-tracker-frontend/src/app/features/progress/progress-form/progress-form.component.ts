import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProgressService } from '../../../core/services/progress.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-progress-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="progress-form-page">
      <header class="page-header">
        <a routerLink="/progress" class="back-link">
          <span class="material-icons">arrow_back</span>
          Back to Progress
        </a>
        <h1>Log Progress</h1>
        <p class="subtitle">Record your current stats</p>
      </header>

      <form [formGroup]="progressForm" (ngSubmit)="onSubmit()" class="card progress-form">
        <div class="form-group">
          <label for="weight">Weight (kg) *</label>
          <div class="input-with-icon">
            <span class="material-icons">monitor_weight</span>
            <input 
              type="number" 
              id="weight" 
              formControlName="weight" 
              placeholder="e.g., 72.5"
              step="0.1"
              min="20"
            >
          </div>
          @if (progressForm.get('weight')?.touched && progressForm.get('weight')?.errors?.['required']) {
            <span class="error-message">Weight is required</span>
          }
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="height">Height (cm) - for BMI</label>
            <div class="input-with-icon">
              <span class="material-icons">height</span>
              <input 
                type="number" 
                id="height" 
                formControlName="height" 
                placeholder="e.g., 175"
                min="100"
                max="250"
              >
            </div>
          </div>

          <div class="form-group">
            <label for="calories">Calories Consumed</label>
            <div class="input-with-icon">
              <span class="material-icons">local_fire_department</span>
              <input 
                type="number" 
                id="calories" 
                formControlName="calories" 
                placeholder="e.g., 2000"
                min="0"
              >
            </div>
          </div>
        </div>

        <div class="form-group">
          <label for="date">Date *</label>
          <input 
            type="date" 
            id="date" 
            formControlName="date"
          >
          @if (progressForm.get('date')?.touched && progressForm.get('date')?.errors?.['required']) {
            <span class="error-message">Date is required</span>
          }
        </div>

        @if (calculatedBmi()) {
          <div class="bmi-preview">
            <span class="material-icons">speed</span>
            <div class="bmi-info">
              <span class="bmi-value">BMI: {{ calculatedBmi() }}</span>
              <span class="bmi-category" [class]="getBmiCategory(calculatedBmi()!)">
                {{ getBmiLabel(calculatedBmi()!) }}
              </span>
            </div>
          </div>
        }

        <div class="form-actions">
          <a routerLink="/progress" class="btn btn-secondary">Cancel</a>
          <button type="submit" class="btn btn-success" [disabled]="progressForm.invalid || submitting()">
            @if (submitting()) {
              <span class="material-icons spinning">sync</span>
              Saving...
            } @else {
              <span class="material-icons">check</span>
              Save Progress
            }
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .progress-form-page {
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

    .progress-form {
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

    .bmi-preview {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem;
      background: var(--background-color);
      border-radius: var(--radius-md);
      border: 1px solid var(--border-color);

      > .material-icons {
        font-size: 1.5rem;
        color: var(--primary-color);
      }
    }

    .bmi-info {
      display: flex;
      flex-direction: column;
    }

    .bmi-value {
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--text-primary);
    }

    .bmi-category {
      font-size: 0.8rem;
      font-weight: 500;

      &.underweight {
        color: var(--accent-color);
      }

      &.normal {
        color: var(--secondary-color);
      }

      &.overweight {
        color: var(--accent-color);
      }

      &.obese {
        color: var(--danger-color);
      }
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
  `]
})
export class ProgressFormComponent {
  private fb = inject(FormBuilder);
  private progressService = inject(ProgressService);
  private authService = inject(AuthService);
  private router = inject(Router);

  submitting = signal(false);

  progressForm: FormGroup = this.fb.group({
    weight: ['', [Validators.required, Validators.min(20)]],
    height: [''],
    calories: [''],
    date: [this.getTodayDate(), Validators.required]
  });

  calculatedBmi(): number | null {
    const weight = this.progressForm.get('weight')?.value;
    const height = this.progressForm.get('height')?.value;
    if (weight && height) {
      const heightM = height / 100;
      return Math.round((weight / (heightM * heightM)) * 10) / 10;
    }
    return null;
  }

  getBmiCategory(bmi: number): string {
    if (bmi < 18.5) return 'underweight';
    if (bmi < 25) return 'normal';
    if (bmi < 30) return 'overweight';
    return 'obese';
  }

  getBmiLabel(bmi: number): string {
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal weight';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
  }

  onSubmit() {
    if (this.progressForm.invalid) return;

    const userId = this.authService.getUserId();
    if (!userId) return;

    this.submitting.set(true);
    const formValue = this.progressForm.value;
    
    const progress = {
      userId,
      weight: Number(formValue.weight),
      calories: formValue.calories ? Number(formValue.calories) : 0,
      date: formValue.date,
      bmi: this.calculatedBmi() ?? undefined
    };

    this.progressService.addProgress(userId, progress).subscribe({
      next: () => this.router.navigate(['/progress']),
      error: () => this.submitting.set(false)
    });
  }

  private getTodayDate(): string {
    return new Date().toISOString().split('T')[0];
  }
}
