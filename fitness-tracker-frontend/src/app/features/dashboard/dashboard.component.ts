import { Component, OnInit, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../core/services/dashboard.service';
import { AuthService } from '../../core/services/auth.service';
import { GoalService } from '../../core/services/goal.service';
import { ProgressService } from '../../core/services/progress.service';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, StatCardComponent, LoadingSpinnerComponent],
  template: `
    <div class="dashboard">
      <header class="page-header">
        <div class="welcome-section">
          <h1>
            <span class="material-icons">dashboard</span>
            Welcome back, {{ authService.currentUser()?.name }}!
          </h1>
          <p class="subtitle">Here's your fitness overview</p>
        </div>
        @if (authService.isTrainer() || authService.isAdmin()) {
          <span class="role-badge" [class.admin]="authService.isAdmin()" [class.trainer]="authService.isTrainer()">
            {{ authService.currentUser()?.role }}
          </span>
        }
      </header>

      @if (loading()) {
        <app-loading-spinner message="Loading dashboard..." />
      } @else {
        <!-- Main Stats -->
        <section class="stats-grid">
          <app-stat-card 
            icon="fitness_center"
            [value]="summary()?.totalWorkouts ?? 0"
            label="Total Workouts"
            accentColor="var(--primary-color)"
          />
          <app-stat-card 
            icon="local_fire_department"
            [value]="summary()?.totalCalories ?? 0"
            label="Calories Burned"
            accentColor="var(--danger-color)"
          />
          <app-stat-card 
            icon="schedule"
            [value]="formattedDuration()"
            label="Total Duration"
            accentColor="var(--secondary-color)"
          />
          <app-stat-card 
            icon="trending_up"
            [value]="workoutTypesCount()"
            label="Workout Types"
            accentColor="var(--accent-color)"
          />
        </section>

        <!-- Progress & Goals Section -->
        <div class="two-column">
          <!-- Active Goals -->
          <section class="goals-section card">
            <div class="section-header">
              <h3>
                <span class="material-icons">flag</span>
                Active Goals
              </h3>
              <a routerLink="/goals" class="view-all">View All</a>
            </div>
            @if (activeGoals().length === 0) {
              <div class="empty-mini">
                <span class="material-icons">emoji_flags</span>
                <p>No active goals</p>
                <a routerLink="/goals/add" class="btn btn-sm btn-primary">Set a Goal</a>
              </div>
            } @else {
              <div class="goals-list">
                @for (goal of activeGoals().slice(0, 3); track goal.id) {
                  <div class="goal-item">
                    <div class="goal-info">
                      <span class="goal-type">{{ goal.targetWeight ? 'Weight Goal' : 'Workout Goal' }}</span>
                      <span class="goal-target">
                        @if (goal.targetWeight) {
                          {{ goal.targetWeight }} kg
                        } @else {
                          {{ goal.workoutsPerWeek }} workouts/week
                        }
                      </span>
                    </div>
                    <span class="status-badge" [class]="goal.status.toLowerCase()">{{ goal.status }}</span>
                  </div>
                }
              </div>
            }
          </section>

          <!-- Latest Progress -->
          <section class="progress-section card">
            <div class="section-header">
              <h3>
                <span class="material-icons">insights</span>
                Latest Progress
              </h3>
              <a routerLink="/progress" class="view-all">View All</a>
            </div>
            @if (latestProgress()) {
              <div class="progress-stats">
                <div class="progress-stat">
                  <span class="value">{{ latestProgress()?.weight ?? '--' }} kg</span>
                  <span class="label">Current Weight</span>
                </div>
                <div class="progress-stat">
                  <span class="value">{{ latestProgress()?.bmi?.toFixed(1) ?? '--' }}</span>
                  <span class="label">BMI</span>
                </div>
                <div class="progress-stat">
                  <span class="value">{{ latestProgress()?.calories ?? '--' }}</span>
                  <span class="label">Calories Today</span>
                </div>
              </div>
            } @else {
              <div class="empty-mini">
                <span class="material-icons">monitoring</span>
                <p>No progress logged</p>
                <a routerLink="/progress/add" class="btn btn-sm btn-primary">Log Progress</a>
              </div>
            }
          </section>
        </div>

        <!-- Workout Breakdown -->
        @if (workoutsByType().length > 0) {
          <section class="workout-breakdown card">
            <h3>Workouts by Type</h3>
            <div class="breakdown-list">
              @for (item of workoutsByType(); track item.type) {
                <div class="breakdown-item">
                  <div class="breakdown-info">
                    <span class="type-name">{{ item.type }}</span>
                    <span class="type-count">{{ item.count }} workouts</span>
                  </div>
                  <div class="progress-bar">
                    <div 
                      class="progress-fill" 
                      [style.width.%]="(item.count / maxWorkoutCount()) * 100"
                    ></div>
                  </div>
                </div>
              }
            </div>
          </section>
        }

        <!-- Quick Actions -->
        <section class="quick-actions">
          <a routerLink="/workouts/add" class="action-card">
            <span class="material-icons">add_circle</span>
            <span>Log Workout</span>
          </a>
          <a routerLink="/meals/add" class="action-card">
            <span class="material-icons">restaurant</span>
            <span>Log Meal</span>
          </a>
          <a routerLink="/progress/add" class="action-card">
            <span class="material-icons">scale</span>
            <span>Track Progress</span>
          </a>
          <a routerLink="/goals/add" class="action-card">
            <span class="material-icons">flag</span>
            <span>Set Goal</span>
          </a>
        </section>

        <!-- Trainer/Admin Section -->
        @if (authService.isTrainer() || authService.isAdmin()) {
          <section class="trainer-section card">
            <h3>
              <span class="material-icons">supervisor_account</span>
              Trainer Tools
            </h3>
            <div class="trainer-actions">
              <a routerLink="/workouts" class="btn btn-secondary">
                <span class="material-icons">list</span>
                Manage Workouts
              </a>
              @if (authService.isAdmin()) {
                <a routerLink="/users" class="btn btn-secondary">
                  <span class="material-icons">people</span>
                  Manage Users
                </a>
              }
            </div>
          </section>
        }
      }
    </div>
  `,
  styles: [`
    .dashboard {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 0.5rem;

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

      .role-badge {
        padding: 0.375rem 0.75rem;
        border-radius: 999px;
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
        background: var(--border-color);
        color: var(--text-secondary);

        &.admin {
          background: linear-gradient(135deg, #ef4444, #dc2626);
          color: white;
        }

        &.trainer {
          background: linear-gradient(135deg, #f97316, #ea580c);
          color: white;
        }
      }
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 1rem;
    }

    .two-column {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1rem;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;

      h3 {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 1rem;
        color: var(--text-primary);

        .material-icons {
          font-size: 1.25rem;
          color: var(--primary-color);
        }
      }

      .view-all {
        font-size: 0.85rem;
        color: var(--primary-color);
        font-weight: 500;

        &:hover {
          text-decoration: underline;
        }
      }
    }

    .goals-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .goal-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem;
      background: var(--bg-secondary);
      border-radius: var(--radius-md);
    }

    .goal-info {
      display: flex;
      flex-direction: column;
      gap: 0.125rem;

      .goal-type {
        font-size: 0.75rem;
        color: var(--text-secondary);
        text-transform: uppercase;
      }

      .goal-target {
        font-weight: 600;
        color: var(--text-primary);
      }
    }

    .status-badge {
      padding: 0.25rem 0.5rem;
      border-radius: 999px;
      font-size: 0.7rem;
      font-weight: 600;
      text-transform: uppercase;

      &.in_progress {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }

      &.achieved {
        background: rgba(59, 130, 246, 0.1);
        color: #3b82f6;
      }
    }

    .progress-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;
      text-align: center;
    }

    .progress-stat {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;

      .value {
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--primary-color);
      }

      .label {
        font-size: 0.75rem;
        color: var(--text-secondary);
      }
    }

    .empty-mini {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 1.5rem;
      text-align: center;
      gap: 0.5rem;

      .material-icons {
        font-size: 2rem;
        color: var(--text-secondary);
        opacity: 0.5;
      }

      p {
        color: var(--text-secondary);
        font-size: 0.9rem;
      }
    }

    .btn-sm {
      padding: 0.375rem 0.75rem;
      font-size: 0.8rem;
    }

    .workout-breakdown {
      h3 {
        margin-bottom: 1.25rem;
        font-size: 1.125rem;
        color: var(--text-primary);
      }
    }

    .breakdown-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .breakdown-item {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .breakdown-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .type-name {
      font-weight: 500;
      color: var(--text-primary);
    }

    .type-count {
      font-size: 0.875rem;
      color: var(--text-secondary);
    }

    .progress-bar {
      height: 8px;
      background: var(--border-color);
      border-radius: 4px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--primary-color), var(--primary-light));
      border-radius: 4px;
      transition: width 0.3s ease;
    }

    .quick-actions {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: 1rem;
    }

    .action-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      padding: 1.5rem 1rem;
      background: white;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      text-align: center;
      transition: all 0.2s;

      .material-icons {
        font-size: 2rem;
        color: var(--primary-color);
      }

      span:last-child {
        font-weight: 500;
        color: var(--text-primary);
      }

      &:hover {
        border-color: var(--primary-color);
        transform: translateY(-2px);
        box-shadow: var(--shadow-md);
      }
    }

    .trainer-section {
      h3 {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 1rem;

        .material-icons {
          color: var(--primary-color);
        }
      }
    }

    .trainer-actions {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }
  `]
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private goalService = inject(GoalService);
  private progressService = inject(ProgressService);
  authService = inject(AuthService);
  
  summary = this.dashboardService.summary;
  loading = this.dashboardService.loading;
  
  goals = this.goalService.goals;
  progress = this.progressService.progressList;

  activeGoals = computed(() => 
    this.goals().filter(g => g.status === 'IN_PROGRESS')
  );

  latestProgress = computed(() => {
    const list = this.progress();
    return list.length > 0 ? list[0] : null;
  });

  workoutsByType = computed(() => {
    const types = this.summary()?.workoutsByType ?? {};
    return Object.entries(types)
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count);
  });

  maxWorkoutCount = computed(() => {
    const types = this.workoutsByType();
    return types.length > 0 ? types[0].count : 1;
  });

  workoutTypesCount = computed(() => {
    return Object.keys(this.summary()?.workoutsByType ?? {}).length;
  });

  formattedDuration = computed(() => {
    const minutes = this.summary()?.totalDuration ?? 0;
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  });

  ngOnInit() {
    const userId = this.authService.currentUser()?.id;
    if (userId) {
      this.dashboardService.getDashboardSummary(userId).subscribe();
      this.goalService.getGoalsByUser(userId).subscribe();
      this.progressService.getProgressByUser(userId).subscribe();
    }
  }
}
