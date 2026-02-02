import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Workout } from '../models/workout.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class WorkoutService {
  private readonly apiUrl = `${environment.apiUrl}/workouts`;
  
  // Signals for reactive state management
  workouts = signal<Workout[]>([]);
  loading = signal<boolean>(false);

  constructor(private http: HttpClient) {}

  getWorkoutsByUser(userId: number): Observable<Workout[]> {
    this.loading.set(true);
    return this.http.get<Workout[]>(`${this.apiUrl}/user/${userId}`).pipe(
      tap(workouts => {
        this.workouts.set(workouts);
        this.loading.set(false);
      })
    );
  }

  addWorkout(workout: Workout): Observable<Workout> {
    return this.http.post<Workout>(this.apiUrl, workout).pipe(
      tap(newWorkout => {
        this.workouts.update(workouts => [...workouts, newWorkout]);
      })
    );
  }

  deleteWorkout(workoutId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${workoutId}`).pipe(
      tap(() => {
        this.workouts.update(workouts => workouts.filter(w => w.id !== workoutId));
      })
    );
  }
}
