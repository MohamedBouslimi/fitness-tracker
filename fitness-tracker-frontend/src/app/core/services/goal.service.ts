import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Goal } from '../models/goal.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class GoalService {
  private readonly apiUrl = `${environment.apiUrl}/goals`;

  goals = signal<Goal[]>([]);
  loading = signal<boolean>(false);

  constructor(private http: HttpClient) {}

  getGoalsByUser(userId: number): Observable<Goal[]> {
    this.loading.set(true);
    return this.http.get<Goal[]>(`${this.apiUrl}/user/${userId}`).pipe(
      tap(goals => {
        this.goals.set(goals);
        this.loading.set(false);
      })
    );
  }

  addGoal(userId: number, goal: Goal): Observable<Goal> {
    return this.http.post<Goal>(`${this.apiUrl}/user/${userId}`, goal).pipe(
      tap(newGoal => {
        this.goals.update(goals => [...goals, newGoal]);
      })
    );
  }

  updateGoalStatus(goalId: number, status: 'IN_PROGRESS' | 'ACHIEVED'): Observable<Goal> {
    return this.http.patch<Goal>(`${this.apiUrl}/${goalId}`, { status }).pipe(
      tap(updatedGoal => {
        this.goals.update(goals => 
          goals.map(g => g.id === goalId ? updatedGoal : g)
        );
      })
    );
  }
}
