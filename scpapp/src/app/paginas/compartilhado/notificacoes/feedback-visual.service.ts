import { Injectable, inject } from '@angular/core';

import { ToastNotificationService } from './toast-notification.service';

@Injectable({
  providedIn: 'root'
})
export class FeedbackVisualService {
  private toastService = inject(ToastNotificationService);

  sucesso(texto: string, titulo = 'Sucesso'): number {
    return this.toastService.exibir({ titulo, texto, tipo: 'success' });
  }

  aviso(texto: string, titulo = 'Aviso'): number {
    return this.toastService.exibir({ titulo, texto, tipo: 'warning' });
  }

  erro(texto: string, titulo = 'Erro'): number {
    return this.toastService.exibir({ titulo, texto, tipo: 'error', duracaoMs: 10000 });
  }

  info(texto: string, titulo = 'Informacao'): number {
    return this.toastService.exibir({ titulo, texto, tipo: 'info' });
  }
}
