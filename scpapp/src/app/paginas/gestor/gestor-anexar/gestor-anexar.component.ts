import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { FeedbackVisualService } from '../../compartilhado/notificacoes/feedback-visual.service';
import { ResponsiveService } from '../../../utils/responsive.service';

@Component({
  selector: 'app-gestor-anexar',
  imports: [SidebarComponent, MenuMobileComponent],
  templateUrl: './gestor-anexar.component.html',
  styleUrl: './gestor-anexar.component.scss'
})
export class GestorAnexarComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private responsiveService = inject(ResponsiveService);
  private feedback = inject(FeedbackVisualService);

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  projetoId = Number(this.route.snapshot.paramMap.get('id'));
  arquivoSelecionado: File | null = null;

  get projetoIdValido(): boolean {
    return !Number.isNaN(this.projetoId) && this.projetoId > 0;
  }

  cancelar(): void {
    if (this.projetoIdValido) {
      this.router.navigate(['/painel/gestor/detalhes', this.projetoId]);
      return;
    }
    this.router.navigate(['/painel/gestor/projetos']);
  }

  selecionarArquivo(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    this.arquivoSelecionado = input.files && input.files.length > 0 ? input.files[0] : null;
  }

  salvarAnexo(evento: Event): void {
    evento.preventDefault();

    if (!this.arquivoSelecionado) {
      this.feedback.aviso('Selecione um arquivo para continuar.');
      return;
    }

    // TODO: integrar upload quando o endpoint de anexos estiver disponivel.
    this.feedback.info('Upload de anexos aguardando endpoint da API.');
  }
}
