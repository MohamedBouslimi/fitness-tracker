import { Component, OnInit, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProgressService } from '../../../core/services/progress.service';
import { AuthService } from '../../../core/services/auth.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { DatePipe, DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-progress-list',
  standalone: true,
  imports: [RouterLink, LoadingSpinnerComponent, DatePipe, DecimalPipe],
  template: `
    <div class="progress-list-page">
      <header class="page-header">
        <div class="header-content">
          <h1>
            <span class="material-icons">trending_up</span>
            Progress Tracker
          </h1>
          <p class="subtitle">Monitor your fitness journey</p>
        </div>
        <a routerLink="/progress/add" class="btn btn-primary">
          <span class="material-icons">add</span>
          Log Progress
        </a>
      </header>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon weight">
            <span class="material-icons">monitor_weight</span>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ latestWeight() | number:'1.1-1' }} kg</span>
            <span class="stat-label">Current Weight</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon bmi">
            <span class="material-icons">speed</span>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ latestBmi() | number:'1.1-1' }}</span>
            <span class="stat-label">Current BMI</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon trend">
            <span class="material-icons">{{ weightTrend() >= 0 ? 'trending_up' : 'trending_down' }}</span>
          </div>
          <div class="stat-info">
            <span class="stat-value" [class.positive]="weightTrend() < 0" [class.negative]="weightTrend() > 0">
              {{ weightTrend() > 0 ? '+' : '' }}{{ weightTrend() | number:'1.1-1' }} kg
            </span>
            <span class="stat-label">Weight Change</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon entries">
            <span class="material-icons">timeline</span>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ progressList().length }}</span>
            <span class="stat-label">Total Entries</span>
          </div>
        </div>
      </div>

      @if (loading()) {
        <app-loading-spinner message="Loading progress..." />
      } @else if (progressList().length === 0) {
        <div class="empty-state card">
          <span class="material-icons">trending_up</span>
          <h3>No Progress Logged</h3>
          <p>Start tracking your progress to see your fitness journey visualized!</p>
          <a routerLink="/progress/add" class="btn btn-primary">
            <span class="material-icons">add</span>
            Log Your First Entry
          </a>
        </div>
      } @else {
        <div class="progress-section card">
          <h3>Progress History</h3>
          <div class="progress-timeline">
            @for (entry of progressList(); track entry.id) {
              <div class="timeline-entry">
                <div class="entry-date">{{ entry.date | date:'mediumDate' }}</div>
                <div class="entry-stats">
                  <div class="entry-stat">
                    <span class="material-icons">monitor_weight</span>
                    <span>{{ entry.weight }} kg</span>
                  </div>
                  @if (entry.bmi) {
                    <div class="entry-stat">
                      <span class="material-icons">speed</span>
                      <span>BMI: {{ entry.bmi | number:'1.1-1' }}</span>
                    </div>
                  }
                  @if (entry.calories) {
                    <div class="entry-stat">
                      <span class="material-icons">local_fire_department</span>
                      <span>{{ entry.calories }} cal</span>
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .progress-list-page {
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
      }
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }

    .stat-card {
      background: var(--card-background);
      padding: 1.25rem;
      border-radius: var(--radius-lg);
      border: 1px solid var(--border-color);
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .stat-icon {
      width: 50px;
      height: 50px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;

      .material-icons {
        font-size: 1.5rem;
        color: white;
      }

      &.weight {
        background: linear-gradient(135deg, #6366f1, #4f46e5);
      }

      &.bmi {
        background: linear-gradient(135deg, #10b981, #059669);
      }

      &.trend {
        background: linear-gradient(135deg, #f59e0b, #d97706);
      }

      &.entries {
        background: linear-gradient(135deg, #8b5cf6, #7c3aed);
      }
    }

    .stat-info {
      display: flex;
      flex-direction: column;
    }

    .stat-value {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--text-primary);

      &.positive {
        color: var(--secondary-color);
      }

      &.negative {
        color: var(--danger-color);
      }
    }

    .stat-label {
      font-size: 0.8rem;
      color: var(--text-secondary);
    }

    .progress-section {
      h3 {
        margin-bottom: 1rem;
        font-size: 1.125rem;
        color: var(--text-primary);
      }
    }

    .progress-timeline {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .timeline-entry {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      background: var(--background-color);
      border-radius: var(--radius-md);
      transition: background 0.2s;

      &:hover {
        background: var(--border-color);
      }
    }

    .entry-date {
      font-weight: 500;
      color: var(--text-primary);
    }

    .entry-stats {
      display: flex;
      gap: 1.5rem;
    }

    .entry-stat {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      color: var(--text-secondary);

      .material-icons {
        font-size: 1.125rem;
        color: var(--primary-color);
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
export class ProgressListComponent implements OnInit {
  private progressService = inject(ProgressService);
  private authService = inject(AuthService);

  progressList = this.progressService.progressList;
  loading = this.progressService.loading;

  latestWeight = computed(() => {
    const list = this.progressList();
    return list.length > 0 ? list[list.length - 1].weight : 0;
  });

  latestBmi = computed(() => {
    const list = this.progressList();
    return list.length > 0 ? (list[list.length - 1].bmi ?? 0) : 0;
  });

  weightTrend = computed(() => {
    const list = this.progressList();
    if (list.length < 2) return 0;
    return list[list.length - 1].weight - list[0].weight;
  });

  ngOnInit() {
    const userId = this.authService.getUserId();
    if (userId) {
      this.progressService.getProgressByUser(userId).subscribe();
    }
  }
}
