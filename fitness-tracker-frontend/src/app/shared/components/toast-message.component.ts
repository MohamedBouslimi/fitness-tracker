import { Component, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-toast-message',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast" *ngIf="visible()" [class.error]="type === 'error'">
      <span class="material-icons">{{ type === 'error' ? 'error' : 'info' }}</span>
      <span>{{ message }}</span>
    </div>
  `,
  styles: [`
    .toast {
      position: fixed;
      bottom: 2rem;
      left: 50%;
      transform: translateX(-50%);
      background: #333;
      color: #fff;
      padding: 1rem 2rem;
      border-radius: 8px;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      z-index: 2000;
      font-size: 1rem;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
      opacity: 0.95;
      transition: opacity 0.3s;
    }
    .toast.error {
      background: #ef4444;
    }
    .material-icons {
      font-size: 1.25rem;
    }
  `]
})
export class ToastMessageComponent {
  @Input() message = '';
  @Input() type: 'info' | 'error' = 'info';
  visible = signal(true);

  hideAfter(ms: number) {
    setTimeout(() => this.visible.set(false), ms);
  }
}
