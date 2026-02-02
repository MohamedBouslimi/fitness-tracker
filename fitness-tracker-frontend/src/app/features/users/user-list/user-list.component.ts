import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { User, UserRole } from '../../../core/models/user.model';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [RouterLink, LoadingSpinnerComponent],
  template: `
    <div class="user-list-page">
      <header class="page-header">
        <div class="header-content">
          <h1>
            <span class="material-icons">people</span>
            User Management
          </h1>
          <p class="subtitle">Admin panel for managing users</p>
        </div>
        <a routerLink="/users/add" class="btn btn-primary">
          <span class="material-icons">person_add</span>
          Add User
        </a>
      </header>

      <div class="admin-notice card">
        <span class="material-icons">admin_panel_settings</span>
        <div>
          <strong>Admin Access</strong>
          <p>You have full access to manage all users in the system.</p>
        </div>
      </div>

      <!-- Trainer Requests Section -->
      @if (trainerRequests().length > 0) {
        <section class="trainer-requests card">
          <div class="section-header">
            <h2>
              <span class="material-icons">pending_actions</span>
              Trainer Requests
              <span class="count-badge">{{ trainerRequests().length }}</span>
            </h2>
          </div>
          <div class="requests-list">
            @for (request of trainerRequests(); track request.id) {
              <div class="request-item">
                <div class="user-avatar trainer-pending">
                  <span class="material-icons">person</span>
                </div>
                <div class="request-info">
                  <h4>{{ request.name }}</h4>
                  <p>{{ request.email }}</p>
                </div>
                <div class="request-actions">
                  <button class="btn btn-primary btn-sm" (click)="approveTrainerRequest(request.id)">
                    <span class="material-icons">check</span>
                    Approve
                  </button>
                </div>
              </div>
            }
          </div>
        </section>
      }

      @if (loading()) {
        <app-loading-spinner message="Loading users..." />
      } @else if (users().length === 0) {
        <div class="empty-state card">
          <span class="material-icons">people</span>
          <h3>No Users Yet</h3>
          <p>Create your first user to start tracking fitness activities!</p>
          <a routerLink="/users/add" class="btn btn-primary">
            <span class="material-icons">person_add</span>
            Create First User
          </a>
        </div>
      } @else {
        <!-- Trainers Section -->
        @if (getTrainers().length > 0) {
          <section class="user-section">
            <h2 class="section-title">
              <span class="material-icons">sports</span>
              Trainers
            </h2>
            <div class="users-grid">
              @for (user of getTrainers(); track user.id) {
                <div class="user-card card">
                  <div class="user-avatar trainer">
                    <span class="material-icons">sports</span>
                  </div>
                  <div class="user-info">
                    <div class="user-header">
                      <h3>{{ user.name }}</h3>
                      <span class="role-badge trainer">{{ user.role }}</span>
                    </div>
                    <p>{{ user.email }}</p>
                    @if (user.assignedUserIds) {
                      <p class="assigned-count">
                        <span class="material-icons">group</span>
                        {{ getAssignedUserCount(user) }} assigned users
                      </p>
                    }
                  </div>
                  <div class="user-actions">
                    <button class="action-btn" (click)="showAssignModal(user)" title="Assign Users">
                      <span class="material-icons">group_add</span>
                    </button>
                    @if (user.id !== authService.currentUser()?.id) {
                      <button class="action-btn delete" (click)="deleteUser(user.id!)" title="Delete User">
                        <span class="material-icons">delete</span>
                      </button>
                    }
                  </div>
                </div>
              }
            </div>
          </section>
        }

        <!-- Regular Users Section -->
        <section class="user-section">
          <h2 class="section-title">
            <span class="material-icons">person</span>
            Users
          </h2>
          <div class="users-grid">
            @for (user of getRegularUsers(); track user.id) {
              <div class="user-card card">
                <div class="user-avatar" [class.pending]="user.trainerRequested">
                  <span class="material-icons">person</span>
                </div>
                <div class="user-info">
                  <div class="user-header">
                    <h3>{{ user.name }}</h3>
                    <span class="role-badge" [class]="user.role ? user.role.toLowerCase() : ''">{{ user.role || 'USER' }}</span>
                    @if (user.trainerRequested) {
                      <span class="pending-badge">Trainer Requested</span>
                    }
                  </div>
                  <p>{{ user.email }}</p>
                </div>
                <div class="user-actions">
                  <button class="action-btn" (click)="changeRole(user)" title="Change Role">
                    <span class="material-icons">manage_accounts</span>
                  </button>
                  @if (user.id !== authService.currentUser()?.id) {
                    <button class="action-btn delete" (click)="deleteUser(user.id!)" title="Delete User">
                      <span class="material-icons">delete</span>
                    </button>
                  }
                </div>
              </div>
            }
          </div>
        </section>

        <!-- Admins Section -->
        @if (getAdmins().length > 0) {
          <section class="user-section">
            <h2 class="section-title">
              <span class="material-icons">admin_panel_settings</span>
              Administrators
            </h2>
            <div class="users-grid">
              @for (user of getAdmins(); track user.id) {
                <div class="user-card card">
                  <div class="user-avatar admin">
                    <span class="material-icons">admin_panel_settings</span>
                  </div>
                  <div class="user-info">
                    <div class="user-header">
                      <h3>{{ user.name }}</h3>
                      <span class="role-badge admin">{{ user.role }}</span>
                    </div>
                    <p>{{ user.email }}</p>
                  </div>
                  <div class="user-actions">
                    @if (user.id !== authService.currentUser()?.id) {
                      <button class="action-btn delete" (click)="deleteUser(user.id!)" title="Delete User">
                        <span class="material-icons">delete</span>
                      </button>
                    }
                  </div>
                </div>
              }
            </div>
          </section>
        }
      }
    </div>

    <!-- Assign Users Modal -->
    @if (showAssign()) {
      <div class="modal-overlay" (click)="closeAssignModal()">
        <div class="modal-content card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Assign Users to {{ selectedTrainer()?.name }}</h3>
            <button class="close-btn" (click)="closeAssignModal()">
              <span class="material-icons">close</span>
            </button>
          </div>
          <div class="modal-body">
            @for (user of getRegularUsers(); track user.id) {
              <label class="user-checkbox">
                <input 
                  type="checkbox" 
                  [checked]="isUserAssignedToTrainer(user.id!)"
                  (change)="toggleUserAssignment(user.id!)"
                />
                <span class="checkmark"></span>
                <span class="user-label">{{ user.name }} ({{ user.email }})</span>
              </label>
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .user-list-page {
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
        font-size: 1rem;
      }
    }

    .admin-notice {
      display: flex;
      align-items: center;
      gap: 1rem;
      background: linear-gradient(135deg, rgba(239, 68, 68, 0.05), rgba(239, 68, 68, 0.02));
      border-color: rgba(239, 68, 68, 0.2);

      .material-icons {
        font-size: 2rem;
        color: #ef4444;
      }

      strong {
        color: var(--text-primary);
      }

      p {
        font-size: 0.85rem;
        color: var(--text-secondary);
        margin-top: 0.25rem;
      }
    }

    .section-title {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 1rem;

      .material-icons {
        color: var(--primary-color);
      }
    }

    .user-section {
      margin-bottom: 1rem;
    }

    .trainer-requests {
      border-color: rgba(249, 115, 22, 0.3);
      background: linear-gradient(135deg, rgba(249, 115, 22, 0.05), rgba(249, 115, 22, 0.02));
    }

    .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1rem;

      h2 {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 1.1rem;
        font-weight: 600;
        color: var(--text-primary);

        .material-icons {
          color: #f97316;
        }
      }
    }

    .count-badge {
      background: #f97316;
      color: white;
      padding: 0.125rem 0.5rem;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .requests-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .request-item {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0.75rem;
      background: var(--background-color);
      border-radius: var(--radius-md);
    }

    .request-info {
      flex: 1;

      h4 {
        font-size: 1rem;
        font-weight: 600;
        color: var(--text-primary);
      }

      p {
        font-size: 0.85rem;
        color: var(--text-secondary);
      }
    }

    .users-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
      gap: 1rem;
    }

    .user-card {
      display: flex;
      align-items: center;
      gap: 1rem;
      transition: all 0.2s ease;

      &:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-md);
      }
    }

    .user-avatar {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      &.admin {
        background: linear-gradient(135deg, #ef4444, #dc2626);
      }

      &.trainer, &.trainer-pending {
        background: linear-gradient(135deg, #f97316, #ea580c);
      }

      &.pending {
        background: linear-gradient(135deg, #eab308, #ca8a04);
      }

      .material-icons {
        font-size: 1.75rem;
        color: white;
      }
    }

    .user-info {
      flex: 1;
      min-width: 0;
    }

    .user-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.25rem;
      flex-wrap: wrap;

      h3 {
        font-size: 1.1rem;
        font-weight: 600;
        color: var(--text-primary);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }

    .role-badge {
      padding: 0.125rem 0.5rem;
      border-radius: 999px;
      font-size: 0.65rem;
      font-weight: 600;
      text-transform: uppercase;
      background: var(--border-color);
      color: var(--text-secondary);

      &.admin {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }

      &.trainer {
        background: rgba(249, 115, 22, 0.1);
        color: #f97316;
      }
    }

    .pending-badge {
      padding: 0.125rem 0.5rem;
      border-radius: 999px;
      font-size: 0.65rem;
      font-weight: 600;
      background: rgba(234, 179, 8, 0.1);
      color: #eab308;
    }

    .assigned-count {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      font-size: 0.75rem;
      color: var(--text-secondary);
      margin-top: 0.25rem;

      .material-icons {
        font-size: 0.875rem;
      }
    }

    .user-info > p {
      font-size: 0.875rem;
      color: var(--text-secondary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .user-actions {
      display: flex;
      gap: 0.5rem;
    }

    .action-btn {
      width: 40px;
      height: 40px;
      border: none;
      border-radius: var(--radius-md);
      background: var(--background-color);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s;

      .material-icons {
        font-size: 1.25rem;
        color: var(--text-secondary);
      }

      &:hover {
        background: rgba(99, 102, 241, 0.1);

        .material-icons {
          color: var(--primary-color);
        }
      }

      &.delete:hover {
        background: rgba(239, 68, 68, 0.1);

        .material-icons {
          color: #ef4444;
        }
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

    /* Modal styles */
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-content {
      width: 100%;
      max-width: 500px;
      max-height: 80vh;
      overflow-y: auto;
    }

    .modal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--border-color);
      margin-bottom: 1rem;

      h3 {
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--text-primary);
      }
    }

    .close-btn {
      background: none;
      border: none;
      cursor: pointer;
      padding: 0.25rem;
      border-radius: var(--radius-sm);

      .material-icons {
        color: var(--text-secondary);
      }

      &:hover .material-icons {
        color: var(--text-primary);
      }
    }

    .modal-body {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .user-checkbox {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem;
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: background 0.2s;

      &:hover {
        background: var(--background-color);
      }

      input {
        width: 18px;
        height: 18px;
        accent-color: var(--primary-color);
      }

      .user-label {
        color: var(--text-primary);
      }
    }

    .btn-sm {
      padding: 0.5rem 1rem;
      font-size: 0.875rem;
    }
  `]
})
export class UserListComponent implements OnInit {
  private userService = inject(UserService);
  authService = inject(AuthService);
  
  users = this.userService.users;
  trainerRequests = this.userService.trainerRequests;
  loading = this.userService.loading;

  showAssign = signal(false);
  selectedTrainer = signal<User | null>(null);

  ngOnInit() {
    this.userService.loadUsers().subscribe();
    this.userService.getTrainerRequests().subscribe();
  }

  getTrainers(): User[] {
    return this.users().filter(u => u.role === 'TRAINER');
  }

  getRegularUsers(): User[] {
    return this.users().filter(u => u.role === 'USER');
  }

  getAdmins(): User[] {
    return this.users().filter(u => u.role === 'ADMIN');
  }

  getAssignedUserCount(trainer: User): number {
    return this.userService.getAssignedUserIds(trainer).length;
  }

  deleteUser(userId: number) {
    if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      this.userService.deleteUser(userId).subscribe();
    }
  }

  approveTrainerRequest(userId: number) {
    this.userService.approveTrainerRequest(userId).subscribe(() => {
      this.userService.loadUsers().subscribe();
    });
  }

  changeRole(user: User) {
    const roles: UserRole[] = ['USER', 'TRAINER', 'ADMIN'];
    const currentIndex = roles.indexOf(user.role);
    const nextRole = roles[(currentIndex + 1) % roles.length];
    
    if (confirm(`Change ${user.name}'s role from ${user.role} to ${nextRole}?`)) {
      this.userService.setRole(user.id!, nextRole).subscribe();
    }
  }

  showAssignModal(trainer: User) {
    this.selectedTrainer.set(trainer);
    this.showAssign.set(true);
  }

  closeAssignModal() {
    this.showAssign.set(false);
    this.selectedTrainer.set(null);
  }

  isUserAssignedToTrainer(userId: number): boolean {
    const trainer = this.selectedTrainer();
    if (!trainer) return false;
    return this.userService.isUserAssignedToTrainer(trainer, userId);
  }

  toggleUserAssignment(userId: number) {
    const trainer = this.selectedTrainer();
    if (!trainer || !trainer.id) return;

    if (!this.isUserAssignedToTrainer(userId)) {
      this.userService.assignUserToTrainer(trainer.id, userId).subscribe(updatedTrainer => {
        this.selectedTrainer.set(updatedTrainer);
      });
    }
  }
}
