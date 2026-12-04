import { AsyncPipe, NgClass, NgFor } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ToastNotification, ToastNotificationService } from './toast-notification.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [AsyncPipe, NgFor, NgClass],
  templateUrl: './toast-container.component.html',
  styleUrl: './toast-container.component.scss'
})
export class ToastContainerComponent {
  private toastService = inject(ToastNotificationService);

  toasts$ = this.toastService.toasts$;

  fechar(id: number): void {
    this.toastService.remover(id);
  }

  trackById(_index: number, toast: ToastNotification): number {
    return toast.id;
  }

  iconePorTipo(tipo: ToastNotification['tipo']): string {
    switch (tipo) {
      case 'success':
        return 'check';
      case 'warning':
        return '!';
      case 'error':
        return 'x';
      default:
        return 'i';
    }
  }
}
