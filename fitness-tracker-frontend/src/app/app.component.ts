import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { LoadingSpinnerComponent } from './shared/components/loading-spinner/loading-spinner.component';
import { ToastMessageComponent } from './shared/components/toast-message.component';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, LoadingSpinnerComponent, ToastMessageComponent],
  template: `
    <app-navbar />
    <app-loading-spinner *ngIf="auth.loading()" [overlay]="true" message="Checking session..." />
    <app-toast-message *ngIf="auth.sessionExpired()" message="Session expired. Please log in again." type="error" />
    <main class="main-content">
      <router-outlet />
    </main>
  `,
  styles: [`
    .main-content {
      padding: 2rem 1rem;
      max-width: 1200px;
      margin: 0 auto;
    }
  `]
})
export class AppComponent {
  auth = inject(AuthService);
  title = 'Fitness Tracker';
}
