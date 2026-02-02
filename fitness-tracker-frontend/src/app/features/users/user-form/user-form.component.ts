import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../../core/services/user.service';
import { USER_ROLES } from '../../../core/models/user.model';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="user-form-page">
      <header class="page-header">
        <a routerLink="/users" class="back-link">
          <span class="material-icons">arrow_back</span>
          Back to Users
        </a>
        <h1>
          <span class="material-icons">person_add</span>
          Create New User
        </h1>
        <p class="subtitle">Add a new user to the system (Admin only)</p>
      </header>

      <form [formGroup]="userForm" (ngSubmit)="onSubmit()" class="card user-form">
        <div class="form-group">
          <label for="name">Full Name *</label>
          <input 
            type="text" 
            id="name" 
            formControlName="name" 
            placeholder="Enter full name"
          >
          @if (userForm.get('name')?.touched && userForm.get('name')?.errors?.['required']) {
            <span class="error-message">Name is required</span>
          }
          @if (userForm.get('name')?.errors?.['minlength']) {
            <span class="error-message">Name must be at least 2 characters</span>
          }
        </div>

        <div class="form-group">
          <label for="email">Email Address *</label>
          <input 
            type="email" 
            id="email" 
            formControlName="email" 
            placeholder="Enter email address"
          >
          @if (userForm.get('email')?.touched && userForm.get('email')?.errors?.['required']) {
            <span class="error-message">Email is required</span>
          }
          @if (userForm.get('email')?.errors?.['email']) {
            <span class="error-message">Please enter a valid email address</span>
          }
        </div>

        <div class="form-group">
          <label for="password">Password *</label>
          <input 
            type="password" 
            id="password" 
            formControlName="password" 
            placeholder="Enter password"
          >
          @if (userForm.get('password')?.touched && userForm.get('password')?.errors?.['required']) {
            <span class="error-message">Password is required</span>
          }
          @if (userForm.get('password')?.errors?.['minlength']) {
            <span class="error-message">Password must be at least 6 characters</span>
          }
        </div>

        <div class="form-group">
          <label for="role">Role *</label>
          <select id="role" formControlName="role">
            @for (role of userRoles; track role) {
              <option [value]="role">{{ role }}</option>
            }
          </select>
        </div>

        <div class="form-actions">
          <a routerLink="/users" class="btn btn-secondary">Cancel</a>
          <button type="submit" class="btn btn-success" [disabled]="userForm.invalid || submitting()">
            @if (submitting()) {
              <span class="material-icons spinning">sync</span>
              Creating...
            } @else {
              <span class="material-icons">person_add</span>
              Create User
            }
          </button>
        </div>
      </form>

      <div class="info-card card">
        <h3>
          <span class="material-icons">info</span>
          Role Permissions
        </h3>
        <ul>
          <li><strong>USER:</strong> Can log workouts, meals, and track personal progress</li>
          <li><strong>TRAINER:</strong> Can assign workouts and manage client exercises</li>
          <li><strong>ADMIN:</strong> Full system access including user management</li>
        </ul>
      </div>
    </div>
  `,
  styles: [`
    .user-form-page {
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

    .user-form {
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

    .info-card {
      background: linear-gradient(135deg, rgba(99, 102, 241, 0.05), rgba(16, 185, 129, 0.05));

      h3 {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 1rem;
        color: var(--text-primary);

        .material-icons {
          color: var(--primary-color);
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
export class UserFormComponent {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private router = inject(Router);

  submitting = signal(false);
  userRoles = USER_ROLES;

  userForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['USER', Validators.required]
  });

  onSubmit() {
    if (this.userForm.invalid) return;

    this.submitting.set(true);
    
    this.userService.createUser(this.userForm.value).subscribe({
      next: () => {
        this.router.navigate(['/users']);
      },
      error: (err) => {
        console.error('Error creating user:', err);
        this.submitting.set(false);
      }
    });
  }
}
