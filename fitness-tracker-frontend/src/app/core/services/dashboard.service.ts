import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { DashboardSummary } from '../models/dashboard.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private readonly apiUrl = `${environment.apiUrl}/dashboard`;
  
  // Signals for reactive state management
  summary = signal<DashboardSummary | null>(null);
  loading = signal<boolean>(false);

  constructor(private http: HttpClient) {}

  getDashboardSummary(userId: number): Observable<DashboardSummary> {
    this.loading.set(true);
    return this.http.get<DashboardSummary>(`${this.apiUrl}/${userId}`).pipe(
      tap(summary => {
        this.summary.set(summary);
        this.loading.set(false);
      })
    );
  }
}
