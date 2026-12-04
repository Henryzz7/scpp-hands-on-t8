import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { LoadingOverlayService } from '../../compartilhado/loading-overlay/loading-overlay.service';
import { FeedbackVisualService } from '../../compartilhado/notificacoes/feedback-visual.service';
import { ResponsiveService } from '../../../utils/responsive.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { EStatusProjeto } from '../../compartilhado/projetos/projetos';

@Component({
  selector: 'app-adeferendo',
  standalone: true,
  imports: [CommonModule, SidebarComponent, MenuMobileComponent],
  templateUrl: './adeferendo.component.html',
  styleUrl: './adeferendo.component.scss'
})
export class AdeferendoComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private projetoService = inject(ProjetoService);
  private loading = inject(LoadingOverlayService);
  private responsiveService = inject(ResponsiveService);
  private feedback = inject(FeedbackVisualService);

  projetoId = Number(this.route.snapshot.paramMap.get('id'));
  projetoTitulo = signal<string>('-');
  erro = '';
  isSalvando = false;
  arquivoSelecionado: File | null = null;
  nomeArquivoSelecionado = '';

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  get projetoIdValido(): boolean {
    return !Number.isNaN(this.projetoId) && this.projetoId > 0;
  }

  ngOnInit(): void {
    if (!this.projetoIdValido) {
      this.erro = 'Projeto inválido para anexar ad referendum.';
      return;
    }

    this.projetoService.consultarPorId(this.projetoId).subscribe({
      next: (projeto) => {
        this.projetoTitulo.set(projeto?.titulo || '-');

        if (projeto?.status !== EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO) {
          this.erro = 'Este projeto não está mais na etapa de avaliação do centro.';
        }
      },
      error: (erro) => {
        this.erro = erro.error?.message || 'Não foi possível carregar o projeto.';
      }
    });
  }

  cancelar(): void {
    if (this.projetoIdValido) {
      this.router.navigate(['/painel/centro/detalhes', this.projetoId]);
      return;
    }

    this.router.navigate(['/painel/centro/projetos']);
  }

  selecionarArquivo(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    this.arquivoSelecionado = input.files && input.files.length > 0 ? input.files[0] : null;
    this.nomeArquivoSelecionado = this.arquivoSelecionado?.name ?? '';
  }

  salvar(evento: Event): void {
    evento.preventDefault();

    if (!this.projetoIdValido) {
      this.erro = 'Projeto inválido para anexar ad referendum.';
      return;
    }

    if (this.erro) {
      return;
    }

    if (!this.arquivoSelecionado) {
      this.feedback.aviso('Selecione um arquivo para continuar.');
      return;
    }

    this.isSalvando = true;

    this.loading.acompanhar(
      this.projetoService.anexarAtaCentro(this.projetoId, this.arquivoSelecionado),
      'Anexando ad referendum...'
    ).subscribe({
      next: () => {
        this.feedback.sucesso(
          'Ad referendum anexado com sucesso. O projeto permanece no centro até a deliberação final em assembleia.'
        );
        this.router.navigate(['/painel/centro/detalhes', this.projetoId]);
      },
      error: (erro) => {
        this.isSalvando = false;
        const msg = erro.error?.message || 'Não foi possível anexar o ad referendum.';
        this.erro = msg;
      },
      complete: () => {
        this.isSalvando = false;
      }
    });
  }
}