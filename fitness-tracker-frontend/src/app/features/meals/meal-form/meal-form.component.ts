import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MealService } from '../../../core/services/meal.service';
import { AuthService } from '../../../core/services/auth.service';
import { MEAL_CATEGORIES } from '../../../core/models/meal.model';

@Component({
  selector: 'app-meal-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="meal-form-page">
      <header class="page-header">
        <a routerLink="/meals" class="back-link">
          <span class="material-icons">arrow_back</span>
          Back to Meals
        </a>
        <h1>Log New Meal</h1>
        <p class="subtitle">Track your nutrition intake</p>
      </header>

      <form [formGroup]="mealForm" (ngSubmit)="onSubmit()" class="card meal-form">
        <div class="form-group">
          <label for="name">Meal Name *</label>
          <input 
            type="text" 
            id="name" 
            formControlName="name" 
            placeholder="e.g., Chicken Salad, Protein Shake"
          >
          @if (mealForm.get('name')?.touched && mealForm.get('name')?.errors?.['required']) {
            <span class="error-message">Meal name is required</span>
          }
        </div>

        <div class="form-group">
          <label for="category">Category</label>
          <select id="category" formControlName="category">
            @for (cat of mealCategories; track cat) {
              <option [value]="cat">{{ cat }}</option>
            }
          </select>
        </div>

        <div class="form-group">
          <label for="calories">Calories *</label>
          <input 
            type="number" 
            id="calories" 
            formControlName="calories" 
            placeholder="e.g., 350"
            min="0"
          >
          @if (mealForm.get('calories')?.touched && mealForm.get('calories')?.errors?.['required']) {
            <span class="error-message">Calories is required</span>
          }
        </div>

        <div class="form-group">
          <label for="date">Date *</label>
          <input 
            type="date" 
            id="date" 
            formControlName="date"
          >
          @if (mealForm.get('date')?.touched && mealForm.get('date')?.errors?.['required']) {
            <span class="error-message">Date is required</span>
          }
        </div>

        <div class="form-actions">
          <a routerLink="/meals" class="btn btn-secondary">Cancel</a>
          <button type="submit" class="btn btn-success" [disabled]="mealForm.invalid || submitting()">
            @if (submitting()) {
              <span class="material-icons spinning">sync</span>
              Saving...
            } @else {
              <span class="material-icons">check</span>
              Log Meal
            }
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .meal-form-page {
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

    .meal-form {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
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
  `]
})
export class MealFormComponent {
  private fb = inject(FormBuilder);
  private mealService = inject(MealService);
  private authService = inject(AuthService);
  private router = inject(Router);

  mealCategories = MEAL_CATEGORIES;
  submitting = signal(false);

  mealForm: FormGroup = this.fb.group({
    name: ['', Validators.required],
    category: ['Lunch'],
    calories: ['', [Validators.required, Validators.min(0)]],
    date: [this.getTodayDate(), Validators.required]
  });

  onSubmit() {
    if (this.mealForm.invalid) return;

    const userId = this.authService.getUserId();
    if (!userId) return;

    this.submitting.set(true);
    const meal = {
      ...this.mealForm.value,
      name: `${this.mealForm.value.category}: ${this.mealForm.value.name}`,
      userId,
      calories: Number(this.mealForm.value.calories)
    };

    this.mealService.addMeal(userId, meal).subscribe({
      next: () => this.router.navigate(['/meals']),
      error: () => this.submitting.set(false)
    });
  }

  private getTodayDate(): string {
    return new Date().toISOString().split('T')[0];
  }
}
