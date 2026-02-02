import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Progress, ProgressAggregate } from '../models/progress.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProgressService {
  private readonly apiUrl = `${environment.apiUrl}/progress`;

  progressList = signal<Progress[]>([]);
  aggregate = signal<ProgressAggregate | null>(null);
  loading = signal<boolean>(false);

  constructor(private http: HttpClient) {}

  getProgressByUser(userId: number): Observable<Progress[]> {
    this.loading.set(true);
    return this.http.get<Progress[]>(`${this.apiUrl}/user/${userId}`).pipe(
      tap(progress => {
        this.progressList.set(progress);
        this.loading.set(false);
      })
    );
  }

  addProgress(userId: number, progress: Progress): Observable<Progress> {
    return this.http.post<Progress>(`${this.apiUrl}/user/${userId}`, progress).pipe(
      tap(newProgress => {
        this.progressList.update(list => [...list, newProgress]);
      })
    );
  }

  getAggregateProgress(userId: number, period?: string): Observable<ProgressAggregate> {
    const params: { [key: string]: string } = {};
    if (period) {
      params['period'] = period;
    }
    return this.http.get<ProgressAggregate>(`${this.apiUrl}/user/${userId}/aggregate`, { params }).pipe(
      tap(aggregate => {
        this.aggregate.set(aggregate);
      })
    );
  }
}
