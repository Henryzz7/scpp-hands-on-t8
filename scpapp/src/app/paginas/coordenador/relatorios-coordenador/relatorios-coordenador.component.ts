import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { FeedbackVisualService } from '../../compartilhado/notificacoes/feedback-visual.service';
import { PdfService } from '../../compartilhado/pdf/pdf.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { EStatusProjeto, Projeto } from '../../compartilhado/projetos/projetos';
import { ResponsiveService } from '../../../utils/responsive.service';

type ProjetoLinha = {
  id: number;
  titulo: string;
  status: EStatusProjeto | undefined;
  vigencia: string;
};

@Component({
  selector: 'app-relatorios-coordenador',
  standalone: true,
  imports: [CommonModule, SidebarComponent, MenuMobileComponent, RouterLink],
  templateUrl: './relatorios-coordenador.component.html',
  styleUrl: './relatorios-coordenador.component.scss',
})
export class RelatoriosCoordenadorComponent implements OnInit {
  private projetoService = inject(ProjetoService);
  private loginService = inject(LoginService);
  private pdfService = inject(PdfService);
  private responsiveService = inject(ResponsiveService);
  private feedback = inject(FeedbackVisualService);

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  carregando = false;
  erro = '';

  projetosEmAndamento: ProjetoLinha[] = [];

  ngOnInit(): void {
    this.carregarProjetos();
  }

  getStatusLabel(status?: EStatusProjeto): string {
    if (!status) return '-';

    const labels: Record<EStatusProjeto, string> = {
      [EStatusProjeto.CANCELADO]: 'Cancelado',
      [EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_PROGRAMA]: 'Aguardando avaliação do programa',
      [EStatusProjeto.VALIDADO_CONSELHO_PROGRAMA]: 'Aprovado pelo programa',
      [EStatusProjeto.REPROVADO_CONSELHO_PROGRAMA]: 'Reprovado pelo programa',
      [EStatusProjeto.REPROVADO_CONSELHO_CENTRO]: 'Reprovado pelo centro',
      [EStatusProjeto.VALIDADO_CONSELHO_CENTRO]: 'Aprovado pelo centro',
      [EStatusProjeto.AGUARDANDO_APROVACAO]: 'Aguardando avaliação do centro',
      [EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO]: 'Aguardando avaliação do centro',
      [EStatusProjeto.APROVADO]: 'Aprovado',
      [EStatusProjeto.REPROVADO]: 'Reprovado',
      [EStatusProjeto.AGUARDANDO_VALIDACAO]: 'Aguardando avaliação do gestor',
      [EStatusProjeto.CONCLUIDO]: 'Finalizado',
      [EStatusProjeto.EM_ANDAMENTO]: 'Em andamento',
    };

    return labels[status];
  }

  getStatusBadgeClass(status?: EStatusProjeto): string {
    if (!status) return 'bg-secondary';
    if (status === EStatusProjeto.EM_ANDAMENTO) return 'bg-warning text-dark';
    if (status === EStatusProjeto.CONCLUIDO) return 'bg-success';
    if (status === EStatusProjeto.REPROVADO || status === EStatusProjeto.CANCELADO) return 'bg-danger';
    return 'bg-primary';
  }

  emitirRelatorioPdf(id: number): void {
    if (!Number.isFinite(id) || id <= 0) {
      return;
    }

    this.pdfService.abrirPdfProjeto(id).subscribe({
      error: () => {
        this.feedback.erro('Não foi possível gerar o PDF do projeto.');
      },
    });
  }

  private carregarProjetos(): void {
    this.carregando = true;
    this.erro = '';

    const coordenadorId = Number(this.loginService.usuarioAutenticado().id ?? 0);

    this.projetoService.consultar().subscribe({
      next: (projetos) => {
        const meus = coordenadorId > 0 ? projetos.filter((p) => p.coordenadorId === coordenadorId) : projetos;
        this.projetosEmAndamento = meus
          .filter((p) => p.status === EStatusProjeto.EM_ANDAMENTO)
          .map((p) => this.mapProjeto(p));
      },
      error: () => {
        this.erro = 'Não foi possível carregar seus projetos em andamento.';
        this.projetosEmAndamento = [];
      },
      complete: () => {
        this.carregando = false;
      },
    });
  }

  private mapProjeto(projeto: Projeto): ProjetoLinha {
    return {
      id: Number(projeto.id ?? 0),
      titulo: projeto.titulo,
      status: projeto.status,
      vigencia: this.formatarVigencia(projeto.dataInicio, projeto.dataFim),
    };
  }

  private formatarVigencia(inicio?: string, fim?: string): string {
    const formatar = (valor?: string) => {
      if (!valor) return '-';
      const data = new Date(valor);
      if (Number.isNaN(data.getTime())) return '-';
      return new Intl.DateTimeFormat('pt-BR').format(data);
    };

    const inicioFmt = formatar(inicio);
    const fimFmt = formatar(fim);
    if (inicioFmt === '-' && fimFmt === '-') return '-';
    return `${inicioFmt} - ${fimFmt}`;
  }
}
