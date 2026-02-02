import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-container">
        <div class="auth-header">
          <div class="logo">
            <span class="material-icons">fitness_center</span>
          </div>
          <h1>Welcome Back</h1>
          <p>Sign in to continue your fitness journey</p>
        </div>

        @if (error()) {
          <div class="alert alert-error">
            <span class="material-icons">error</span>
            {{ error() }}
          </div>
        }

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="auth-form">
          <div class="form-group">
            <label for="email">Email Address</label>
            <div class="input-wrapper">
              <span class="material-icons">email</span>
              <input 
                type="email" 
                id="email" 
                formControlName="email" 
                placeholder="Enter your email"
              >
            </div>
            @if (loginForm.get('email')?.touched && loginForm.get('email')?.errors?.['required']) {
              <span class="error-message">Email is required</span>
            }
            @if (loginForm.get('email')?.errors?.['email']) {
              <span class="error-message">Please enter a valid email</span>
            }
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <div class="input-wrapper">
              <span class="material-icons">lock</span>
              <input 
                [type]="showPassword() ? 'text' : 'password'" 
                id="password" 
                formControlName="password" 
                placeholder="Enter your password"
              >
              <button type="button" class="toggle-password" (click)="showPassword.set(!showPassword())">
                <span class="material-icons">{{ showPassword() ? 'visibility_off' : 'visibility' }}</span>
              </button>
            </div>
            @if (loginForm.get('password')?.touched && loginForm.get('password')?.errors?.['required']) {
              <span class="error-message">Password is required</span>
            }
          </div>

          <button type="submit" class="btn btn-primary btn-full" [disabled]="loginForm.invalid || loading()">
            @if (loading()) {
              <span class="material-icons spinning">sync</span>
              Signing in...
            } @else {
              <span class="material-icons">login</span>
              Sign In
            }
          </button>
        </form>

        <div class="auth-footer">
          <p>Don't have an account? <a routerLink="/register">Create one</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 2rem;
    }

    .auth-container {
      background: white;
      border-radius: 20px;
      padding: 2.5rem;
      width: 100%;
      max-width: 420px;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    }

    .auth-header {
      text-align: center;
      margin-bottom: 2rem;

      .logo {
        width: 70px;
        height: 70px;
        background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 1rem;

        .material-icons {
          font-size: 2rem;
          color: white;
        }
      }

      h1 {
        font-size: 1.75rem;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 0.5rem;
      }

      p {
        color: var(--text-secondary);
      }
    }

    .alert {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 1rem;
      border-radius: var(--radius-md);
      margin-bottom: 1.5rem;
      font-size: 0.9rem;

      &.alert-error {
        background: #fef2f2;
        color: #dc2626;
        border: 1px solid #fecaca;
      }

      .material-icons {
        font-size: 1.25rem;
      }
    }

    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .form-group {
      label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 500;
        color: var(--text-primary);
      }
    }

    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;

      > .material-icons {
        position: absolute;
        left: 1rem;
        color: var(--text-secondary);
        font-size: 1.25rem;
      }

      input {
        width: 100%;
        padding: 0.875rem 1rem 0.875rem 3rem;
        border: 2px solid var(--border-color);
        border-radius: var(--radius-md);
        font-size: 1rem;
        transition: all 0.2s;

        &:focus {
          outline: none;
          border-color: var(--primary-color);
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
        }
      }

      .toggle-password {
        position: absolute;
        right: 0.75rem;
        background: none;
        border: none;
        color: var(--text-secondary);
        cursor: pointer;
        padding: 0.25rem;

        &:hover {
          color: var(--primary-color);
        }
      }
    }

    .error-message {
      display: block;
      color: var(--danger-color);
      font-size: 0.8rem;
      margin-top: 0.25rem;
    }

    .btn-full {
      width: 100%;
      padding: 1rem;
      font-size: 1rem;
      margin-top: 0.5rem;
    }

    .spinning {
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .auth-footer {
      text-align: center;
      margin-top: 1.5rem;
      padding-top: 1.5rem;
      border-top: 1px solid var(--border-color);

      p {
        color: var(--text-secondary);

        a {
          color: var(--primary-color);
          font-weight: 500;

          &:hover {
            text-decoration: underline;
          }
        }
      }
    }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loading = this.authService.loading;
  error = this.authService.error;
  showPassword = signal(false);

  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  onSubmit() {
    if (this.loginForm.invalid) return;
    this.authService.login(this.loginForm.value).subscribe({
      next: () => {
        this.authService.sessionExpired.set(false);
        // Navigation is handled in AuthService.login()
      }
    });
  }
}
