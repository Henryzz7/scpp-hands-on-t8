import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-modal-motivo',
  imports: [CommonModule, FormsModule],
  templateUrl: './modal-motivo.component.html',
  styles: `
    .motivo-textarea {
      resize: vertical;
      min-height: 110px;
    }
  `,
})
export class ModalMotivoComponent {
  activeModal = inject(NgbActiveModal);

  titulo = 'Informe um motivo';
  mensagem = '';
  placeholder = 'Descreva o motivo...';
  obrigatorio = false;
  confirmarLabel = 'Confirmar';
  cancelarLabel = 'Cancelar';

  motivo = '';

  confirmar(): void {
    if (this.obrigatorio && !this.motivo.trim()) return;
    this.activeModal.close(this.motivo.trim());
  }

  cancelar(): void {
    this.activeModal.dismiss(null);
  }
}

