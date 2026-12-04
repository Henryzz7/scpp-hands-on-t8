import { inject, Injectable } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalConfirmacaoComponent } from './modal-confirmacao.component';
import { ModalMotivoComponent } from './modal-motivo.component';

type ModalMotivoOptions = {
  titulo?: string;
  mensagem?: string;
  placeholder?: string;
  obrigatorio?: boolean;
  confirmarLabel?: string;
  cancelarLabel?: string;
};

@Injectable({
  providedIn: 'root'
})
export class ConfirmacaoService {
  private modal = inject(NgbModal);

  async confirmar(mensagem?: string): Promise<boolean> {
    const modalRef = this.modal.open(ModalConfirmacaoComponent);
    if (mensagem) {
      modalRef.componentInstance.mensagem = mensagem;
    }
    return modalRef.result.then(() => true).catch(() => false);
  }

  async solicitarMotivo(options: ModalMotivoOptions = {}): Promise<string | null> {
    const modalRef = this.modal.open(ModalMotivoComponent);

    modalRef.componentInstance.titulo = options.titulo ?? modalRef.componentInstance.titulo;
    modalRef.componentInstance.mensagem = options.mensagem ?? modalRef.componentInstance.mensagem;
    modalRef.componentInstance.placeholder = options.placeholder ?? modalRef.componentInstance.placeholder;
    modalRef.componentInstance.obrigatorio = options.obrigatorio ?? modalRef.componentInstance.obrigatorio;
    modalRef.componentInstance.confirmarLabel = options.confirmarLabel ?? modalRef.componentInstance.confirmarLabel;
    modalRef.componentInstance.cancelarLabel = options.cancelarLabel ?? modalRef.componentInstance.cancelarLabel;

    return modalRef.result.then((motivo) => String(motivo ?? '')).catch(() => null);
  }
}
