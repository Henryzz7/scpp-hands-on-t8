import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of } from 'rxjs';
import { ResponsiveService } from '../../../utils/responsive.service';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { FeedbackVisualService } from '../../compartilhado/notificacoes/feedback-visual.service';
import { PdfService } from '../../compartilhado/pdf/pdf.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import {
  EFinanciamento,
  EStatusProjeto,
  ETipoArquivo,
  ETipoProjeto,
  Projeto
} from '../../compartilhado/projetos/projetos';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';

type MembroEquipe = {
  nome: string;
  papel: string;
  cpf: string;
  curso: string;
  cargaHoraria: string;
};

type OdsVinculo = {
  codigo: number;
  nome: string;
  cor: string;
};

type AnexoProjeto = {
  nome: string;
  descricao?: string;
  acao: 'relatorio' | 'url';
  url?: string;
};

type ProjetoDetalhado = {
  id: number;
  titulo: string;
  curso: string;
  status: string;
  tipoProjeto: string;
  financiamento: string;
  temFinanciamento: boolean;
  resumo: string;
  palavrasChave: string;
  introducao: string;
  objetivos: string;
  metodologia: string;
  resultados: string;
  parcerias: string;
  referencias: string;
  coordenadorNome: string;
  coordenadorEmail: string;
  vigencia: string;
  ultimaSubmissao: string;
  centroLotacao: string;
  cursoVinculo: string;
  programaPos: string;
  gruposPesquisa: string;
  agenciaFinanciadora: string;
  valorFomento: string;
  envolveEtica: string;
  equipe: MembroEquipe[];
  ods: OdsVinculo[];
  anexos: AnexoProjeto[];
  fluxoAprovacao: string;
  etapaAtualFluxo: string;
  pendenciaCentro: string;
  statusCentroResumo: string;
};

type OdsCatalogo = {
  id: number;
  nome: string;
  cor: string;
};

const ODS_CATALOGO: OdsCatalogo[] = [
  { id: 1, nome: 'Erradicação da Pobreza', cor: '#E5243B' },
  { id: 2, nome: 'Fome Zero', cor: '#DDA63A' },
  { id: 3, nome: 'Saúde e Bem-Estar', cor: '#4C9F38' },
  { id: 4, nome: 'Educação de Qualidade', cor: '#C5192D' },
  { id: 5, nome: 'Igualdade de Gênero', cor: '#FF3A21' },
  { id: 6, nome: 'Água Potável e Saneamento', cor: '#26BDE2' },
  { id: 7, nome: 'Energia Limpa e Acessível', cor: '#FCC30B' },
  { id: 8, nome: 'Trabalho Decente e Crescimento', cor: '#A21942' },
  { id: 9, nome: 'Indústria, Inovação e Infraestrutura', cor: '#FD6925' },
  { id: 10, nome: 'Redução das Desigualdades', cor: '#DD1367' },
  { id: 11, nome: 'Cidades e Comunidades Sustentáveis', cor: '#FD9D24' },
  { id: 12, nome: 'Consumo e Produção Responsáveis', cor: '#BF8B2E' },
  { id: 13, nome: 'Ação Contra a Mudança Global do Clima', cor: '#3F7E44' },
  { id: 14, nome: 'Vida na Água', cor: '#0A97D9' },
  { id: 15, nome: 'Vida Terrestre', cor: '#56C02B' },
  { id: 16, nome: 'Paz, Justiça e Instituições Eficazes', cor: '#00689D' },
  { id: 17, nome: 'Parcerias e Meios de Implementação', cor: '#19486A' }
];

@Component({
  selector: 'app-detalhes-projeto-centro',
  standalone: true,
  imports: [SidebarComponent, MenuMobileComponent, CommonModule, RouterLink],
  templateUrl: './detalhes-projeto-centro.component.html',
  styleUrl: './detalhes-projeto-centro.component.scss'
})
export class DetalhesProjetoCentroComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private pdfService = inject(PdfService);
  private projetoService = inject(ProjetoService);
  private usuarioService = inject(UsuarioService);
  private responsiveService = inject(ResponsiveService);
  private feedback = inject(FeedbackVisualService);

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  projeto = signal<ProjetoDetalhado>(this.criarModeloVazio(0));

  temValor(valor?: string | null): boolean {
    if (!valor) return false;
    const texto = String(valor).trim();
    return texto !== '' && texto !== '-';
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const idParam = params.get('id');
      const id = Number(idParam);

      if (!idParam || Number.isNaN(id) || id <= 0) {
        this.projeto.set(this.criarModeloVazio(0));
        return;
      }

      this.carregarProjeto(id);
    });
  }

  statusClass(status: string): string {
    if (!status || status === '-') return '';
    const statusNormalizado = status.toLowerCase();

    if (
      statusNormalizado.includes('reprovado') ||
      statusNormalizado.includes('cancelado')
    ) {
      return 'vermelho';
    }

    if (
      statusNormalizado.includes('aprovado') ||
      statusNormalizado.includes('finalizado') ||
      statusNormalizado.includes('concluído') ||
      statusNormalizado.includes('concluido')
    ) {
      return 'verde';
    }

    return 'amarelo';
  }

  abrirTelaAvaliacao(): void {
    const id = this.projeto().id;
    if (!Number.isFinite(id) || id <= 0) {
      return;
    }

    this.router.navigate(['/painel/centro/avaliar', id]);
  }

  abrirTelaAdReferendum(): void {
    const id = this.projeto().id;
    if (!Number.isFinite(id) || id <= 0) {
      return;
    }

    this.router.navigate(['/painel/centro/adeferendo', id]);
  }

  abrirAnexo(anexo: AnexoProjeto): void {
    if (anexo.acao === 'url') {
      if (!anexo.url) {
        this.feedback.aviso('Arquivo indisponível.');
        return;
      }

      window.open(anexo.url, '_blank');
      return;
    }

    this.abrirRelatorioSubmissao();
  }

  abrirRelatorioSubmissao(): void {
    const id = this.projeto().id;
    if (!Number.isFinite(id) || id <= 0) {
      return;
    }

    this.pdfService.abrirPdfProjeto(id).subscribe({
      error: () => {
        this.feedback.erro('Não foi possível gerar o PDF do projeto.');
      }
    });
  }

  private carregarProjeto(id: number): void {
    this.projetoService.consultarPorId(id).subscribe({
      next: (projeto) => {
        this.projeto.set(this.mapProjetoDetalhado(projeto));
        this.carregarDetalhesUsuarios(projeto);
      },
      error: () => {
        this.projeto.set(this.criarModeloVazio(id));
      }
    });
  }

  private mapProjetoDetalhado(projeto: Projeto): ProjetoDetalhado {
    const dadosCom = projeto.dadosComFinanciamento;
    const dadosSem = projeto.dadosSemFinanciamento;
    const palavrasChave = this.formatarPalavrasChave(
      dadosSem?.palavrasChave ?? dadosCom?.palavrasChave
    );

    const anexos = this.mapAnexos(projeto);
    const temFinanciamento = projeto.tipoFinanciamento === EFinanciamento.COM_FINANCIAMENTO;
    const envolveEtica = (projeto.arquivos ?? []).some(
      (item) => item.tipo === ETipoArquivo.COMITE_ETICA
    )
      ? 'Sim'
      : 'Não informado';

    const possuiDocumentoCentro = (projeto.arquivos ?? []).some(
      (item) => item.tipo === ETipoArquivo.ATA_APROVACAO_CENTRO
    );

    const pendenciaCentro =
      projeto.status === EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO && possuiDocumentoCentro
        ? 'Ad referendum registrado no centro, porém o projeto ainda está pendente de deliberação final da assembleia antes do envio ao gestor.'
        : '-';

    const statusCentroResumo =
      projeto.status === EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO && possuiDocumentoCentro
        ? 'Ad referendum registrado / pendente assembleia'
        : projeto.status === EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO
          ? 'Pendente decisão do centro'
          : '-';

    return {
      id: Number(projeto.id ?? 0),
      titulo: projeto.titulo || '-',
      curso: '-',
      status: this.mapStatusLabel(projeto.status),
      tipoProjeto: this.mapTipoProjetoLabel(projeto.tipo),
      financiamento: this.mapFinanciamentoLabel(projeto.tipoFinanciamento),
      temFinanciamento,
      resumo: dadosSem?.resumo ?? dadosCom?.resumo ?? '-',
      palavrasChave,
      introducao: dadosSem?.introducao ?? '-',
      objetivos: dadosSem?.objetivos ?? '-',
      metodologia: dadosSem?.metodologia ?? '-',
      resultados: dadosSem?.resultados ?? '-',
      parcerias: dadosSem?.parcerias ?? '-',
      referencias: dadosSem?.referencias ?? '-',
      coordenadorNome: '-',
      coordenadorEmail: '-',
      vigencia: this.formatarVigencia(projeto.dataInicio, projeto.dataFim),
      ultimaSubmissao: '-',
      centroLotacao: projeto.centroLotacao || '-',
      cursoVinculo: '-',
      programaPos: projeto.programaPos || '-',
      gruposPesquisa: '-',
      agenciaFinanciadora: dadosCom?.agenciaFinanciadora ?? '-',
      valorFomento: dadosCom?.valorFinanciamento
        ? this.formatarMoeda(dadosCom.valorFinanciamento)
        : '-',
      envolveEtica,
      equipe: this.mapEquipeBasica(projeto.membros ?? []),
      ods: this.mapOds(projeto.ods ?? []),
      anexos,
      fluxoAprovacao: this.mapFluxoAprovacao(projeto.tipo),
      etapaAtualFluxo: this.mapEtapaAtualFluxo(projeto.status),
      pendenciaCentro,
      statusCentroResumo
    };
  }

  private mapFluxoAprovacao(tipo?: ETipoProjeto | null): string {
    if (tipo === ETipoProjeto.POS_GRADUACAO) {
      return 'Coordenador → Programa de Pós-Graduação → Centro → Gestor';
    }

    if (tipo === ETipoProjeto.INSTITUCIONAL) {
      return 'Coordenador → Centro → Gestor';
    }

    return '-';
  }

  private mapEtapaAtualFluxo(status?: EStatusProjeto | null): string {
    if (!status) return '-';

    const labels: Partial<Record<EStatusProjeto, string>> = {
      [EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_PROGRAMA]:
        'Aguardando decisão do Programa de Pós-Graduação',
      [EStatusProjeto.REPROVADO_CONSELHO_PROGRAMA]:
        'Reprovado no Programa de Pós-Graduação',
      [EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO]:
        'Aguardando decisão do Centro',
      [EStatusProjeto.REPROVADO_CONSELHO_CENTRO]:
        'Reprovado no Centro',
      [EStatusProjeto.AGUARDANDO_VALIDACAO]:
        'Encaminhado ao Gestor para validação final',
      [EStatusProjeto.APROVADO]:
        'Aprovado pelo Gestor',
      [EStatusProjeto.REPROVADO]:
        'Reprovado pelo Gestor',
      [EStatusProjeto.CONCLUIDO]:
        'Projeto concluído',
      [EStatusProjeto.EM_ANDAMENTO]:
        'Projeto em andamento'
    };

    return labels[status] ?? '-';
  }

  private mapTipoProjetoLabel(tipo?: ETipoProjeto | null): string {
    if (!tipo) return '-';

    const labels: Record<ETipoProjeto, string> = {
      [ETipoProjeto.POS_GRADUACAO]: 'Pós-graduação',
      [ETipoProjeto.INSTITUCIONAL]: 'Institucional'
    };

    return labels[tipo] ?? String(tipo);
  }

  private mapFinanciamentoLabel(financiamento?: EFinanciamento | null): string {
    if (!financiamento) return '-';

    const labels: Record<EFinanciamento, string> = {
      [EFinanciamento.COM_FINANCIAMENTO]: 'Com financiamento',
      [EFinanciamento.SEM_FINANCIAMENTO]: 'Sem financiamento'
    };

    return labels[financiamento] ?? String(financiamento);
  }

  private carregarDetalhesUsuarios(projeto: Projeto): void {
    const coordenadorId = Number(projeto.coordenadorId ?? 0);
    const coordenador$ = coordenadorId
      ? this.usuarioService.consultarPorId(coordenadorId).pipe(catchError(() => of(null)))
      : of(null);

    const membros = projeto.membros ?? [];
    const membros$ = this.carregarEquipeDetalhada(membros);

    forkJoin({ coordenador: coordenador$, equipe: membros$ }).subscribe({
      next: ({ coordenador, equipe }) => {
        this.projeto.update((atual) => ({
          ...atual,
          coordenadorNome: coordenador?.nome ?? atual.coordenadorNome,
          coordenadorEmail: coordenador?.email ?? atual.coordenadorEmail,
          cursoVinculo:
            coordenador?.matricula?.nomeCurso ??
            coordenador?.titulacaoMaxima?.nomeCurso ??
            atual.cursoVinculo,
          equipe: equipe.length ? equipe : atual.equipe
        }));
      }
    });
  }

  private mapAnexos(projeto: Projeto): AnexoProjeto[] {
    const anexos: AnexoProjeto[] = [
      {
        nome: 'Relatório de Submissão (Automático)',
        descricao: 'Documento gerado pelo sistema.',
        acao: 'relatorio'
      }
    ];

    const arquivos = projeto.arquivos ?? [];
    if (!arquivos.length) {
      return anexos;
    }

    const basePorTipo: Record<ETipoArquivo, { nome: string; descricao: string }> = {
      [ETipoArquivo.ANEXO_EXTRA]: {
        nome: 'Anexo Extra',
        descricao: 'Documento adicional enviado no cadastro/edição do projeto.'
      },
      [ETipoArquivo.AGENCIA_FOMENTO]: {
        nome: 'Documento da Agência de Fomento',
        descricao: 'Documento enviado para projetos com financiamento.'
      },
      [ETipoArquivo.COMITE_ETICA]: {
        nome: 'Documento do Comitê de Ética',
        descricao: 'Documento enviado no cadastro/edição do projeto.'
      },
      [ETipoArquivo.ATA_APROVACAO_CENTRO]: {
        nome: 'Documento do Centro',
        descricao: 'Documento enviado pelo centro na etapa de aprovação.'
      }
    };

    const contadores: Partial<Record<ETipoArquivo, number>> = {};

    for (const arquivo of arquivos) {
      if (!arquivo?.url || !arquivo?.tipo) continue;

      const base = basePorTipo[arquivo.tipo];
      if (!base) continue;

      contadores[arquivo.tipo] = (contadores[arquivo.tipo] ?? 0) + 1;
      const idx = contadores[arquivo.tipo] ?? 1;

      const nome =
        arquivo.tipo === ETipoArquivo.ANEXO_EXTRA
          ? `${base.nome} ${idx}`
          : idx > 1
            ? `${base.nome} ${idx}`
            : base.nome;

      anexos.push({
        nome,
        descricao: base.descricao,
        acao: 'url',
        url: arquivo.url
      });
    }

    return anexos;
  }

  private carregarEquipeDetalhada(
    membros: Array<{ usuarioId?: number | null; perfil?: string | null; cargaHoraria?: number | null }>
  ) {
    if (!membros.length) {
      return of([]);
    }

    const requisicoes = membros.map((membro) => this.buscarMembroDetalhado(membro));
    return forkJoin(requisicoes).pipe(catchError(() => of([])));
  }

  private buscarMembroDetalhado(membro: {
    usuarioId?: number | null;
    perfil?: string | null;
    cargaHoraria?: number | null;
  }) {
    const usuarioId = Number(membro?.usuarioId ?? 0);
    const cargaHoraria = this.formatarCargaHoraria(membro?.cargaHoraria);
    const papel = this.formatarPerfil(membro?.perfil);

    if (!usuarioId) {
      return of({
        nome: '-',
        papel,
        cpf: '-',
        curso: '-',
        cargaHoraria
      });
    }

    return this.usuarioService.consultarPorId(usuarioId).pipe(
      map((usuario) => ({
        nome: usuario?.nome ?? `Usuário ${usuarioId}`,
        papel,
        cpf: usuario?.brasileiro?.cpf ?? usuario?.cpf ?? '-',
        curso:
          usuario?.matricula?.nomeCurso ??
          usuario?.titulacaoMaxima?.nomeCurso ??
          '-',
        cargaHoraria
      })),
      catchError(() =>
        of({
          nome: `Usuário ${usuarioId}`,
          papel,
          cpf: '-',
          curso: '-',
          cargaHoraria
        })
      )
    );
  }

  private mapEquipeBasica(
    membros: Array<{ usuarioId?: number | null; perfil?: string | null; cargaHoraria?: number | null }>
  ): MembroEquipe[] {
    if (!membros.length) return [];

    return membros.map((membro) => {
      const usuarioId = Number(membro?.usuarioId ?? 0);

      return {
        nome: usuarioId ? `Usuário ${usuarioId}` : '-',
        papel: this.formatarPerfil(membro?.perfil),
        cpf: '-',
        curso: '-',
        cargaHoraria: this.formatarCargaHoraria(membro?.cargaHoraria)
      };
    });
  }

  private mapOds(ods: Array<{ id?: number | null }>): OdsVinculo[] {
    if (!ods.length) return [];

    return ods
      .map((item) => {
        const codigo = Number(item?.id ?? 0);
        if (!codigo) return null;

        const referencia = ODS_CATALOGO.find((entry) => entry.id === codigo);

        return {
          codigo,
          nome: referencia?.nome ?? `ODS ${codigo}`,
          cor: referencia?.cor ?? '#6577a6'
        };
      })
      .filter((item): item is OdsVinculo => item !== null);
  }

  private mapStatusLabel(status?: EStatusProjeto): string {
    if (!status) return '-';

    const labels: Record<EStatusProjeto, string> = {
      [EStatusProjeto.CANCELADO]: 'Cancelado',
      [EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_PROGRAMA]:
        'Aguardando avaliação do programa',
      [EStatusProjeto.REPROVADO_CONSELHO_PROGRAMA]:
        'Reprovado pelo programa',
      [EStatusProjeto.VALIDADO_CONSELHO_PROGRAMA]:
        'Aprovado pelo programa',
      [EStatusProjeto.REPROVADO_CONSELHO_CENTRO]:
        'Reprovado pelo centro',
      [EStatusProjeto.VALIDADO_CONSELHO_CENTRO]:
        'Aprovado pelo centro',
      [EStatusProjeto.AGUARDANDO_APROVACAO]:
        'Aguardando avaliação do centro',
      [EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO]:
        'Aguardando avaliação do centro',
      [EStatusProjeto.APROVADO]:
        'Aprovado',
      [EStatusProjeto.REPROVADO]:
        'Reprovado',
      [EStatusProjeto.AGUARDANDO_VALIDACAO]:
        'Aguardando avaliação do gestor',
      [EStatusProjeto.CONCLUIDO]:
        'Finalizado',
      [EStatusProjeto.EM_ANDAMENTO]:
        'Em andamento'
    };

    return labels[status] ?? String(status);
  }

  private formatarVigencia(inicio?: string, fim?: string): string {
    const inicioFmt = this.formatarDataPtBr(inicio);
    const fimFmt = this.formatarDataPtBr(fim);

    if (inicioFmt === '-' && fimFmt === '-') return '-';

    return `${inicioFmt} - ${fimFmt}`;
  }

  private formatarDataPtBr(valor?: string): string {
    if (!valor) return '-';

    const partes = valor.split('-').map((v) => Number(v));
    if (partes.length !== 3 || partes.some((v) => Number.isNaN(v))) return '-';

    const data = new Date(partes[0], partes[1] - 1, partes[2]);
    if (Number.isNaN(data.getTime())) return '-';

    return new Intl.DateTimeFormat('pt-BR').format(data);
  }

  private formatarPalavrasChave(palavras?: string[]): string {
    if (!palavras?.length) return '-';

    const filtradas = palavras.map((item) => item.trim()).filter(Boolean);
    return filtradas.length ? filtradas.join(', ') : '-';
  }

  private formatarMoeda(valor: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  }

  private formatarPerfil(perfil?: string | null): string {
    if (!perfil) return '-';

    return perfil
      .toString()
      .toLowerCase()
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (letra) => letra.toUpperCase());
  }

  private formatarCargaHoraria(valor?: number | null): string {
    if (!valor || Number.isNaN(valor)) return '-';
    return `${valor}h`;
  }

  private criarModeloVazio(id: number): ProjetoDetalhado {
    return {
      id,
      titulo: '-',
      curso: '-',
      status: '-',
      tipoProjeto: '-',
      financiamento: '-',
      temFinanciamento: false,
      resumo: '-',
      palavrasChave: '-',
      introducao: '-',
      objetivos: '-',
      metodologia: '-',
      resultados: '-',
      parcerias: '-',
      referencias: '-',
      coordenadorNome: '-',
      coordenadorEmail: '-',
      vigencia: '-',
      ultimaSubmissao: '-',
      centroLotacao: '-',
      cursoVinculo: '-',
      programaPos: '-',
      gruposPesquisa: '-',
      agenciaFinanciadora: '-',
      valorFomento: '-',
      envolveEtica: '-',
      equipe: [],
      ods: [],
      anexos: [],
      fluxoAprovacao: '-',
      etapaAtualFluxo: '-',
      pendenciaCentro: '-',
      statusCentroResumo: '-'
    };
  }
}