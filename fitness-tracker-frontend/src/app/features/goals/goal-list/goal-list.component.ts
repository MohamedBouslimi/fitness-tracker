import { Component, OnInit, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GoalService } from '../../../core/services/goal.service';
import { AuthService } from '../../../core/services/auth.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-goal-list',
  standalone: true,
  imports: [RouterLink, LoadingSpinnerComponent],
  template: `
    <div class="goal-list-page">
      <header class="page-header">
        <div class="header-content">
          <h1>
            <span class="material-icons">flag</span>
            Fitness Goals
          </h1>
          <p class="subtitle">Set and track your fitness objectives</p>
        </div>
        <a routerLink="/goals/add" class="btn btn-primary">
          <span class="material-icons">add</span>
          New Goal
        </a>
      </header>

      <div class="stats-bar">
        <div class="stat-item">
          <span class="stat-value">{{ totalGoals() }}</span>
          <span class="stat-label">Total Goals</span>
        </div>
        <div class="stat-item achieved">
          <span class="stat-value">{{ achievedGoals() }}</span>
          <span class="stat-label">Achieved</span>
        </div>
        <div class="stat-item in-progress">
          <span class="stat-value">{{ inProgressGoals() }}</span>
          <span class="stat-label">In Progress</span>
        </div>
      </div>

      @if (loading()) {
        <app-loading-spinner message="Loading goals..." />
      } @else if (goals().length === 0) {
        <div class="empty-state card">
          <span class="material-icons">flag</span>
          <h3>No Goals Set</h3>
          <p>Set your first fitness goal to start tracking your progress!</p>
          <a routerLink="/goals/add" class="btn btn-primary">
            <span class="material-icons">add</span>
            Create Your First Goal
          </a>
        </div>
      } @else {
        <div class="goals-grid">
          @for (goal of goals(); track goal.id) {
            <div class="goal-card card" [class.achieved]="goal.status === 'ACHIEVED'">
              <div class="goal-status-badge" [class]="goal.status.toLowerCase()">
                <span class="material-icons">{{ goal.status === 'ACHIEVED' ? 'check_circle' : 'schedule' }}</span>
                {{ goal.status === 'ACHIEVED' ? 'Achieved' : 'In Progress' }}
              </div>
              
              <div class="goal-targets">
                <div class="target-item">
                  <span class="material-icons">monitor_weight</span>
                  <div class="target-info">
                    <span class="target-value">{{ goal.targetWeight }} kg</span>
                    <span class="target-label">Target Weight</span>
                  </div>
                </div>
                <div class="target-item">
                  <span class="material-icons">fitness_center</span>
                  <div class="target-info">
                    <span class="target-value">{{ goal.workoutsPerWeek }}x</span>
                    <span class="target-label">Workouts/Week</span>
                  </div>
                </div>
              </div>

              @if (goal.status === 'IN_PROGRESS') {
                <button class="btn btn-success btn-sm" (click)="markAchieved(goal.id!)">
                  <span class="material-icons">check</span>
                  Mark as Achieved
                </button>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .goal-list-page {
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
          color: var(--accent-color);
        }
      }

      .subtitle {
        color: var(--text-secondary);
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
      min-width: 120px;

      &.achieved .stat-value {
        color: var(--secondary-color);
      }

      &.in-progress .stat-value {
        color: var(--accent-color);
      }
    }

    .stat-value {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--primary-color);
    }

    .stat-label {
      font-size: 0.8rem;
      color: var(--text-secondary);
    }

    .goals-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1rem;
    }

    .goal-card {
      position: relative;
      transition: transform 0.2s ease, box-shadow 0.2s ease;

      &:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-md);
      }

      &.achieved {
        border-color: var(--secondary-color);
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.05), transparent);
      }
    }

    .goal-status-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      padding: 0.375rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      margin-bottom: 1rem;

      .material-icons {
        font-size: 1rem;
      }

      &.achieved {
        background: rgba(16, 185, 129, 0.1);
        color: var(--secondary-color);
      }

      &.in_progress {
        background: rgba(245, 158, 11, 0.1);
        color: var(--accent-color);
      }
    }

    .goal-targets {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .target-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;

      > .material-icons {
        font-size: 1.5rem;
        color: var(--primary-color);
      }
    }

    .target-info {
      display: flex;
      flex-direction: column;
    }

    .target-value {
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--text-primary);
    }

    .target-label {
      font-size: 0.8rem;
      color: var(--text-secondary);
    }

    .btn-sm {
      padding: 0.5rem 1rem;
      font-size: 0.85rem;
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
export class GoalListComponent implements OnInit {
  private goalService = inject(GoalService);
  private authService = inject(AuthService);

  goals = this.goalService.goals;
  loading = this.goalService.loading;

  totalGoals = computed(() => this.goals().length);
  achievedGoals = computed(() => this.goals().filter(g => g.status === 'ACHIEVED').length);
  inProgressGoals = computed(() => this.goals().filter(g => g.status === 'IN_PROGRESS').length);

  ngOnInit() {
    const userId = this.authService.getUserId();
    if (userId) {
      this.goalService.getGoalsByUser(userId).subscribe();
    }
  }

  markAchieved(goalId: number) {
    this.goalService.updateGoalStatus(goalId, 'ACHIEVED').subscribe();
  }
}
