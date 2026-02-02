import { Component, OnInit, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MealService } from '../../../core/services/meal.service';
import { AuthService } from '../../../core/services/auth.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-meal-list',
  standalone: true,
  imports: [RouterLink, LoadingSpinnerComponent, DatePipe],
  template: `
    <div class="meal-list-page">
      <header class="page-header">
        <div class="header-content">
          <h1>
            <span class="material-icons">restaurant</span>
            Meal Tracker
          </h1>
          <p class="subtitle">Track your daily nutrition</p>
        </div>
        <a routerLink="/meals/add" class="btn btn-primary">
          <span class="material-icons">add</span>
          Log Meal
        </a>
      </header>

      <div class="stats-bar">
        <div class="stat-item">
          <span class="stat-value">{{ todayCalories() }}</span>
          <span class="stat-label">Today's Calories</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ totalMeals() }}</span>
          <span class="stat-label">Total Meals</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ avgCalories() }}</span>
          <span class="stat-label">Avg per Meal</span>
        </div>
      </div>

      @if (loading()) {
        <app-loading-spinner message="Loading meals..." />
      } @else if (meals().length === 0) {
        <div class="empty-state card">
          <span class="material-icons">restaurant</span>
          <h3>No Meals Logged</h3>
          <p>Start tracking your nutrition by logging your first meal!</p>
          <a routerLink="/meals/add" class="btn btn-primary">
            <span class="material-icons">add</span>
            Log Your First Meal
          </a>
        </div>
      } @else {
        <div class="meals-grid">
          @for (meal of meals(); track meal.id) {
            <div class="meal-card card">
              <div class="meal-header">
                <div class="meal-name">
                  <span class="material-icons">{{ getMealIcon(meal.name) }}</span>
                  <span>{{ meal.name }}</span>
                </div>
                <span class="meal-date">{{ meal.date | date:'shortDate' }}</span>
              </div>
              <div class="meal-calories">
                <span class="calories-value">{{ meal.calories }}</span>
                <span class="calories-label">calories</span>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .meal-list-page {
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
          color: var(--secondary-color);
        }
      }

      .subtitle {
        color: var(--text-secondary);
        font-size: 1rem;
      }
    }

    .stats-bar {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .stat-item {
      background: var(--card-background);
      padding: 1rem 1.5rem;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
      min-width: 140px;
    }

    .stat-value {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--secondary-color);
    }

    .stat-label {
      font-size: 0.8rem;
      color: var(--text-secondary);
    }

    .meals-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1rem;
    }

    .meal-card {
      transition: transform 0.2s ease, box-shadow 0.2s ease;

      &:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-md);
      }
    }

    .meal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .meal-name {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 600;
      color: var(--text-primary);

      .material-icons {
        color: var(--secondary-color);
      }
    }

    .meal-date {
      font-size: 0.8rem;
      color: var(--text-secondary);
    }

    .meal-calories {
      display: flex;
      align-items: baseline;
      gap: 0.25rem;
    }

    .calories-value {
      font-size: 1.75rem;
      font-weight: 700;
      color: var(--primary-color);
    }

    .calories-label {
      font-size: 0.9rem;
      color: var(--text-secondary);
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
export class MealListComponent implements OnInit {
  private mealService = inject(MealService);
  private authService = inject(AuthService);

  meals = this.mealService.meals;
  loading = this.mealService.loading;

  totalMeals = computed(() => this.meals().length);
  
  todayCalories = computed(() => {
    const today = new Date().toISOString().split('T')[0];
    return this.meals()
      .filter(m => m.date === today)
      .reduce((sum, m) => sum + m.calories, 0);
  });

  avgCalories = computed(() => {
    const total = this.meals().reduce((sum, m) => sum + m.calories, 0);
    return this.meals().length > 0 ? Math.round(total / this.meals().length) : 0;
  });

  ngOnInit() {
    const userId = this.authService.getUserId();
    if (userId) {
      this.mealService.getMealsByUser(userId).subscribe();
    }
  }

  getMealIcon(name: string): string {
    const lower = name.toLowerCase();
    if (lower.includes('breakfast')) return 'bakery_dining';
    if (lower.includes('lunch')) return 'lunch_dining';
    if (lower.includes('dinner')) return 'dinner_dining';
    if (lower.includes('snack')) return 'cookie';
    return 'restaurant';
  }
}
