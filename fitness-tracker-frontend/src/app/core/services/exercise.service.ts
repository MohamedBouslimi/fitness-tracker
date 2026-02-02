import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Exercise } from '../models/exercise.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ExerciseService {
  private readonly apiUrl = `${environment.apiUrl}/exercises`;

  exercises = signal<Exercise[]>([]);
  loading = signal<boolean>(false);

  constructor(private http: HttpClient) {}

  getExercisesByWorkout(workoutId: number): Observable<Exercise[]> {
    this.loading.set(true);
    return this.http.get<Exercise[]>(`${this.apiUrl}/workout/${workoutId}`).pipe(
      tap(exercises => {
        this.exercises.set(exercises);
        this.loading.set(false);
      })
    );
  }

  addExercise(workoutId: number, exercise: Exercise): Observable<Exercise> {
    return this.http.post<Exercise>(`${this.apiUrl}/workout/${workoutId}`, exercise).pipe(
      tap(newExercise => {
        this.exercises.update(exercises => [...exercises, newExercise]);
      })
    );
  }

  deleteExercise(exerciseId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${exerciseId}`).pipe(
      tap(() => {
        this.exercises.update(exercises => exercises.filter(e => e.id !== exerciseId));
      })
    );
  }
}
