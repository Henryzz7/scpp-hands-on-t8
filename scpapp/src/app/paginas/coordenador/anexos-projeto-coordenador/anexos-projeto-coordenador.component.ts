import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { FeedbackVisualService } from '../../compartilhado/notificacoes/feedback-visual.service';
import { PdfService } from '../../compartilhado/pdf/pdf.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { ResponsiveService } from '../../../utils/responsive.service';

type Anexo = {
  nome: string;
  tipo: string;
  emitidoEm?: string;
  url?: string;
};

@Component({
  selector: 'app-anexos-projeto-coordenador',
  standalone: true,
  imports: [CommonModule, SidebarComponent, MenuMobileComponent, RouterLink],
  templateUrl: './anexos-projeto-coordenador.component.html',
  styleUrl: './anexos-projeto-coordenador.component.scss',
})
export class AnexosProjetoCoordenadorComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private projetoService = inject(ProjetoService);
  private pdfService = inject(PdfService);
  private responsiveService = inject(ResponsiveService);
  private feedback = inject(FeedbackVisualService);

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  projetoId = 0;
  projetoTitulo = '';

  anexosPrincipais: Anexo[] = [];
  anexosOutros: Anexo[] = [];

  arquivoSelecionado?: File;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id') ?? 0);
    this.projetoId = Number.isFinite(id) ? id : 0;

    if (this.projetoId > 0) {
      this.anexosPrincipais = [
        {
          nome: 'Relatório de Submissão (Automático)',
          tipo: 'RELATORIO_SUBMISSAO',
        },
      ];

      this.projetoService.consultarPorId(this.projetoId).subscribe({
        next: (projeto) => {
          this.projetoTitulo = projeto.titulo;
          const emitidoEm = this.formatarDataPtBr(projeto.dataFim || projeto.dataInicio);
          this.anexosPrincipais = this.anexosPrincipais.map((anexo, idx) =>
            idx === 0 && emitidoEm !== '-' ? { ...anexo, emitidoEm } : anexo
          );

          const arquivos = projeto.arquivos ?? [];
          this.anexosOutros = this.mapArquivos(arquivos);
        },
      });
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.arquivoSelecionado = input.files?.[0] ?? undefined;
  }

  enviarAnexo(event: Event): void {
    event.preventDefault();
  }

  visualizarRelatorioSubmissao(): void {
    if (!this.projetoId || this.projetoId <= 0) {
      return;
    }

    this.pdfService.abrirPdfProjeto(this.projetoId).subscribe({
      error: () => {
        this.feedback.erro('Não foi possível gerar o PDF do projeto.');
      },
    });
  }

  visualizarAnexo(anexo: Anexo): void {
    if (anexo.tipo === 'RELATORIO_SUBMISSAO') {
      this.visualizarRelatorioSubmissao();
      return;
    }

    if (!anexo.url) {
      this.feedback.aviso('Arquivo indisponível.');
      return;
    }

    window.open(anexo.url, '_blank');
  }

  private mapArquivos(arquivos: Array<{ tipo?: string | null; url?: string | null }>): Anexo[] {
    if (!arquivos.length) return [];

    const basePorTipo: Record<string, string> = {
      COMITE_ETICA: 'Documento do Comitê de Ética',
      AGENCIA_FOMENTO: 'Documento da Agência de Fomento',
      ATA_APROVACAO_CENTRO: 'Ata de Aprovação do Centro',
      ANEXO_EXTRA: 'Anexo Extra',
    };

    const contadores: Record<string, number> = {};

    return arquivos
      .filter((a) => !!a?.tipo && !!a?.url)
      .map((arquivo) => {
        const tipo = String(arquivo.tipo);
        const base = basePorTipo[tipo] ?? tipo;
        contadores[tipo] = (contadores[tipo] ?? 0) + 1;
        const idx = contadores[tipo];

        const nome =
          tipo === 'ANEXO_EXTRA'
            ? `${base} ${idx}`
            : idx > 1
              ? `${base} ${idx}`
              : base;

        return {
          nome,
          tipo,
          url: String(arquivo.url),
        };
      });
  }

  private formatarDataPtBr(valor?: string): string {
    if (!valor) return '-';
    const partes = valor.split('-').map((v) => Number(v));
    if (partes.length !== 3 || partes.some((v) => Number.isNaN(v))) return '-';

    const data = new Date(partes[0], partes[1] - 1, partes[2]);
    if (Number.isNaN(data.getTime())) return '-';
    return new Intl.DateTimeFormat('pt-BR').format(data);
  }
}
