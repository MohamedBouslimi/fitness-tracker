import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { User, TrainerRequest, UserRole } from '../models/user.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly apiUrl = `${environment.apiUrl}/users`;
  
  // Signals for reactive state management
  users = signal<User[]>([]);
  selectedUser = signal<User | null>(null);
  trainerRequests = signal<TrainerRequest[]>([]);
  loading = signal<boolean>(false);

  constructor(private http: HttpClient) {}

  loadUsers(): Observable<User[]> {
    this.loading.set(true);
    return this.http.get<User[]>(this.apiUrl).pipe(
      tap(users => {
        this.users.set(users);
        this.loading.set(false);
      })
    );
  }

  createUser(user: User): Observable<User> {
    return this.http.post<User>(this.apiUrl, user).pipe(
      tap(newUser => {
        this.users.update(users => [...users, newUser]);
      })
    );
  }

  deleteUser(userId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${userId}`).pipe(
      tap(() => {
        this.users.update(users => users.filter(u => u.id !== userId));
      })
    );
  }

  setSelectedUser(user: User | null): void {
    this.selectedUser.set(user);
  }

  // Trainer request methods
  requestTrainer(userId: number): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/${userId}/request-trainer`, {}).pipe(
      tap(user => {
        this.users.update(users => users.map(u => u.id === userId ? user : u));
      })
    );
  }

  getTrainerRequests(): Observable<TrainerRequest[]> {
    this.loading.set(true);
    return this.http.get<TrainerRequest[]>(`${this.apiUrl}/trainer-requests`).pipe(
      tap(requests => {
        this.trainerRequests.set(requests);
        this.loading.set(false);
      })
    );
  }

  approveTrainerRequest(userId: number): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/${userId}/approve-trainer`, {}).pipe(
      tap(user => {
        this.trainerRequests.update(requests => requests.filter(r => r.id !== userId));
        this.users.update(users => users.map(u => u.id === userId ? user : u));
      })
    );
  }

  // Trainer assignment methods
  assignUserToTrainer(trainerId: number, userId: number): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/${trainerId}/assign/${userId}`, {}).pipe(
      tap(trainer => {
        this.users.update(users => users.map(u => u.id === trainerId ? trainer : u));
      })
    );
  }

  // Get assigned users for a trainer
  getAssignedUserIds(trainer: User): number[] {
    if (!trainer.assignedUserIds) return [];
    return trainer.assignedUserIds.split(',').map(id => parseInt(id, 10)).filter(id => !isNaN(id));
  }

  // Check if a user is assigned to a trainer
  isUserAssignedToTrainer(trainer: User, userId: number): boolean {
    const assignedIds = this.getAssignedUserIds(trainer);
    return assignedIds.includes(userId);
  }

  // Set user role (Admin only)
  setRole(userId: number, role: UserRole): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/${userId}/role`, { role }).pipe(
      tap(user => {
        this.users.update(users => users.map(u => u.id === userId ? user : u));
      })
    );
  }

  // Get users filtered by role
  getUsersByRole(role: UserRole): User[] {
    return this.users().filter(u => u.role === role);
  }

  // Get trainers
  getTrainers(): User[] {
    return this.getUsersByRole('TRAINER');
  }

  // Get regular users
  getRegularUsers(): User[] {
    return this.getUsersByRole('USER');
  }
}
