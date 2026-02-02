import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, throwError, of } from 'rxjs';
import { Router } from '@angular/router';
import { User, LoginRequest, RegisterRequest, UserRole } from '../models/user.model';
import { environment } from '../../../environments/environment';
import { decodeJwt, isTokenExpired } from '../utils/jwt';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = `${environment.apiUrl}/users`;
  private readonly STORAGE_KEY = 'fitness_tracker_user';
  private readonly TOKEN_KEY = 'fitness_tracker_token';

  // Signals for reactive auth state
  currentUser = signal<User | null>(this.loadUserFromStorage());
  token = signal<string | null>(this.loadTokenFromStorage());
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  sessionExpired = signal<boolean>(false);

  // Computed properties for role checks
  isAuthenticated = computed(() => !!this.currentUser() && !!this.token() && !isTokenExpired(this.token()!));
  isAdmin = computed(() => this.currentUser()?.role === 'ADMIN');
  isTrainer = computed(() => this.currentUser()?.role === 'TRAINER');
  isUser = computed(() => this.currentUser()?.role === 'USER');
  canManageUsers = computed(() => this.isAdmin());
  canAssignWorkouts = computed(() => this.isAdmin() || this.isTrainer());
  hasRequestedTrainer = computed(() => this.currentUser()?.trainerRequested === true);

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.checkTokenOnStartup();
  }

  login(credentials: LoginRequest): Observable<{ user: User, token: string }> {
    this.loading.set(true);
    this.error.set(null);
    return this.http.post<{ user: User, token: string }>(`${this.apiUrl}/login`, credentials).pipe(
      tap(({ user, token }) => {
        this.setCurrentUser(user);
        this.setToken(token);
        this.loading.set(false);
        this.router.navigate(['/dashboard']);
      }),
      catchError(err => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Login failed. Please check your credentials.');
        return throwError(() => err);
      })
    );
  }

  register(data: RegisterRequest): Observable<User> {
    this.loading.set(true);
    this.error.set(null);
    
    return this.http.post<User>(`${this.apiUrl}/register`, data).pipe(
      tap(user => {
        this.setCurrentUser(user);
        this.loading.set(false);
      }),
      catchError(err => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Registration failed. Please try again.');
        return throwError(() => err);
      })
    );
  }

  logout(): void {
    this.currentUser.set(null);
    this.token.set(null);
    localStorage.removeItem(this.STORAGE_KEY);
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem('selectedUserId');
    this.router.navigate(['/login']);
  }

  private setCurrentUser(user: User): void {
    this.currentUser.set(user);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
    if (user.id) {
      localStorage.setItem('selectedUserId', String(user.id));
    }
  }

  private setToken(token: string): void {
    this.token.set(token);
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  private loadTokenFromStorage(): string | null {
    try {
      return localStorage.getItem(this.TOKEN_KEY) || null;
    } catch {
      return null;
    }
  }
  // On app startup, check for token and validate
  checkTokenOnStartup(): void {
    const token = this.loadTokenFromStorage();
    if (!token) {
      this.logout();
      return;
    }
    if (isTokenExpired(token)) {
      this.sessionExpired.set(true);
      this.logout();
      return;
    }
    // Optionally, call backend to validate token
    this.loading.set(true);
    this.http.post(`${environment.apiUrl}/auth/validate`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      next: () => {
        this.token.set(token);
        this.loading.set(false);
      },
      error: () => {
        this.sessionExpired.set(true);
        this.logout();
        this.loading.set(false);
      }
    });
  }
  // For guards: check if token is valid
  hasValidToken(): boolean {
    const token = this.token();
    return !!token && !isTokenExpired(token);
  }

  private loadUserFromStorage(): User | null {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }

  getUserId(): number | null {
    return this.currentUser()?.id ?? null;
  }

  hasRole(...roles: UserRole[]): boolean {
    const userRole = this.currentUser()?.role;
    return userRole ? roles.includes(userRole) : false;
  }

  // Update the current user (e.g., after trainer request approval)
  updateCurrentUser(user: User): void {
    this.setCurrentUser(user);
  }
}
