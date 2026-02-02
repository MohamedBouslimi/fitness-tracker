import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    @if (authService.isAuthenticated()) {
      <nav class="navbar">
        <div class="navbar-container">
          <a routerLink="/dashboard" class="logo">
            <span class="material-icons">fitness_center</span>
            <span class="logo-text">Fitness Tracker</span>
          </a>
          
          <ul class="nav-links">
            <li>
              <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">
                <span class="material-icons">dashboard</span>
                <span>Dashboard</span>
              </a>
            </li>
            <li>
              <a routerLink="/workouts" routerLinkActive="active" class="nav-link">
                <span class="material-icons">fitness_center</span>
                <span>Workouts</span>
              </a>
            </li>
            <li>
              <a routerLink="/meals" routerLinkActive="active" class="nav-link">
                <span class="material-icons">restaurant</span>
                <span>Meals</span>
              </a>
            </li>
            <li>
              <a routerLink="/goals" routerLinkActive="active" class="nav-link">
                <span class="material-icons">flag</span>
                <span>Goals</span>
              </a>
            </li>
            <li>
              <a routerLink="/progress" routerLinkActive="active" class="nav-link">
                <span class="material-icons">trending_up</span>
                <span>Progress</span>
              </a>
            </li>
            @if (authService.isAdmin()) {
              <li>
                <a routerLink="/users" routerLinkActive="active" class="nav-link admin-link">
                  <span class="material-icons">admin_panel_settings</span>
                  <span>Users</span>
                </a>
              </li>
            }
          </ul>

          <div class="nav-right">
            <!-- Trainer Request Button for regular users -->
            @if (authService.isUser() && !authService.hasRequestedTrainer()) {
              <button class="trainer-request-btn" (click)="requestTrainer()" title="Request Trainer Status">
                <span class="material-icons">sports</span>
                <span class="btn-text">Become Trainer</span>
              </button>
            }
            @if (authService.hasRequestedTrainer()) {
              <span class="pending-request">
                <span class="material-icons">hourglass_top</span>
                <span class="btn-text">Pending</span>
              </span>
            }

            <div class="user-menu">
              <div class="user-info">
                <span class="user-name">{{ authService.currentUser()?.name }}</span>
                <span class="user-role" [class]="'role-' + authService.currentUser()?.role?.toLowerCase()">
                  {{ authService.currentUser()?.role }}
                </span>
              </div>
              <button class="logout-btn" (click)="authService.logout()" title="Logout">
                <span class="material-icons">logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>
    }
  `,
  styles: [`
    .navbar {
      background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
      padding: 0 1rem;
      box-shadow: var(--shadow-md);
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .navbar-container {
      max-width: 1400px;
      margin: 0 auto;
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 64px;
      gap: 1rem;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: white;
      font-weight: 600;
      font-size: 1.25rem;
      flex-shrink: 0;
      
      .material-icons {
        font-size: 1.75rem;
      }
    }

    .nav-links {
      display: flex;
      list-style: none;
      gap: 0.25rem;
      flex-wrap: nowrap;
      overflow-x: auto;
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: rgba(255, 255, 255, 0.85);
      padding: 0.5rem 0.875rem;
      border-radius: var(--radius-md);
      transition: all 0.2s ease;
      font-weight: 500;
      white-space: nowrap;

      &:hover {
        background: rgba(255, 255, 255, 0.15);
        color: white;
      }

      &.active {
        background: rgba(255, 255, 255, 0.2);
        color: white;
      }

      .material-icons {
        font-size: 1.25rem;
      }
    }

    .admin-link {
      &.active {
        background: rgba(239, 68, 68, 0.3);
      }
    }

    .nav-right {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .trainer-request-btn {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: rgba(249, 115, 22, 0.9);
      border: none;
      color: white;
      padding: 0.5rem 1rem;
      border-radius: var(--radius-md);
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        background: #f97316;
        transform: translateY(-1px);
      }

      .material-icons {
        font-size: 1.25rem;
      }
    }

    .pending-request {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: rgba(234, 179, 8, 0.2);
      color: #fbbf24;
      padding: 0.5rem 1rem;
      border-radius: var(--radius-md);
      font-weight: 500;
      font-size: 0.875rem;

      .material-icons {
        font-size: 1.25rem;
        animation: pulse 2s infinite;
      }
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }

    .user-menu {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .user-info {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      text-align: right;
    }

    .user-name {
      color: white;
      font-weight: 500;
      font-size: 0.9rem;
    }

    .user-role {
      font-size: 0.7rem;
      font-weight: 600;
      padding: 0.125rem 0.5rem;
      border-radius: 20px;
      text-transform: uppercase;
      letter-spacing: 0.5px;

      &.role-admin {
        background: #ef4444;
        color: white;
      }

      &.role-trainer {
        background: #f59e0b;
        color: white;
      }

      &.role-user {
        background: rgba(255, 255, 255, 0.2);
        color: white;
      }
    }

    .logout-btn {
      background: rgba(255, 255, 255, 0.15);
      border: none;
      color: white;
      width: 40px;
      height: 40px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;

      &:hover {
        background: rgba(239, 68, 68, 0.8);
      }

      .material-icons {
        font-size: 1.25rem;
      }
    }

    @media (max-width: 900px) {
      .nav-link span:not(.material-icons) {
        display: none;
      }
      
      .logo-text {
        display: none;
      }

      .user-info {
        display: none;
      }

      .btn-text {
        display: none;
      }
    }
  `]
})
export class NavbarComponent {
  authService = inject(AuthService);
  private userService = inject(UserService);

  requestTrainer() {
    const userId = this.authService.getUserId();
    if (!userId) return;

    if (confirm('Would you like to request trainer status? An admin will review your request.')) {
      this.userService.requestTrainer(userId).subscribe(updatedUser => {
        this.authService.updateCurrentUser(updatedUser);
      });
    }
  }
}
