import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Meal } from '../models/meal.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MealService {
  private readonly apiUrl = `${environment.apiUrl}/meals`;

  meals = signal<Meal[]>([]);
  dailyCalories = signal<number>(0);
  loading = signal<boolean>(false);

  constructor(private http: HttpClient) {}

  getMealsByUser(userId: number): Observable<Meal[]> {
    this.loading.set(true);
    return this.http.get<Meal[]>(`${this.apiUrl}/user/${userId}`).pipe(
      tap(meals => {
        this.meals.set(meals);
        this.loading.set(false);
      })
    );
  }

  addMeal(userId: number, meal: Meal): Observable<Meal> {
    return this.http.post<Meal>(`${this.apiUrl}/user/${userId}`, meal).pipe(
      tap(newMeal => {
        this.meals.update(meals => [...meals, newMeal]);
      })
    );
  }

  getDailyCalories(userId: number, date: string): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/user/${userId}/calories`, {
      params: { date }
    }).pipe(
      tap(calories => {
        this.dailyCalories.set(calories);
      })
    );
  }

  deleteMeal(mealId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${mealId}`).pipe(
      tap(() => {
        this.meals.update(meals => meals.filter(m => m.id !== mealId));
      })
    );
  }
}
