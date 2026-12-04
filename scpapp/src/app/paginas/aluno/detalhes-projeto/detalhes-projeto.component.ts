import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LoginService } from '../../compartilhado/login/login.service';
import { PdfService } from '../../compartilhado/pdf/pdf.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { ResponsiveService } from '../../../utils/responsive.service';
import { FeedbackVisualService } from '../../compartilhado/notificacoes/feedback-visual.service';
import { EFinanciamento, EStatusProjeto, ETipoArquivo, ETipoProjeto, Projeto } from '../../compartilhado/projetos/projetos';
import { catchError } from 'rxjs/internal/operators/catchError';
import { forkJoin } from 'rxjs/internal/observable/forkJoin';
import { map } from 'rxjs/internal/operators/map';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { CommonModule } from '@angular/common';
import { of } from 'rxjs';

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
  podeEditar: boolean;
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
  feedback: string;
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
};

type OdsCatalogo = {
  id: number;
  nome: string;
  cor: string;
};

const ODS_CATALOGO: OdsCatalogo[] = [
  { id: 1, nome: 'Erradicacao da Pobreza', cor: '#E5243B' },
  { id: 2, nome: 'Fome Zero', cor: '#DDA63A' },
  { id: 3, nome: 'Saude e Bem-Estar', cor: '#4C9F38' },
  { id: 4, nome: 'Educacao de Qualidade', cor: '#C5192D' },
  { id: 5, nome: 'Igualdade de Genero', cor: '#FF3A21' },
  { id: 6, nome: 'Agua Potavel e Saneamento', cor: '#26BDE2' },
  { id: 7, nome: 'Energia Limpa e Acessivel', cor: '#FCC30B' },
  { id: 8, nome: 'Trabalho Decente e Crescimento', cor: '#A21942' },
  { id: 9, nome: 'Industria, Inovacao e Infraestrutura', cor: '#FD6925' },
  { id: 10, nome: 'Reducao das Desigualdades', cor: '#DD1367' },
  { id: 11, nome: 'Cidades e Comunidades Sustentaveis', cor: '#FD9D24' },
  { id: 12, nome: 'Consumo e Producao Responsaveis', cor: '#BF8B2E' },
  { id: 13, nome: 'Acao Contra a Mudanca Global do Clima', cor: '#3F7E44' },
  { id: 14, nome: 'Vida na Agua', cor: '#0A97D9' },
  { id: 15, nome: 'Vida Terrestre', cor: '#56C02B' },
  { id: 16, nome: 'Paz, Justica e Instituicoes Eficazes', cor: '#00689D' },
  { id: 17, nome: 'Parcerias e Meios de Implementacao', cor: '#19486A' }
];


@Component({
  selector: 'app-detalhes-projeto',
  imports: [MenuMobileComponent, SidebarComponent,CommonModule],
  templateUrl: './detalhes-projeto.component.html',
  styleUrl: './detalhes-projeto.component.scss'
})
export class DetalhesProjetoAlunoComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private loginService = inject(LoginService);
  private pdfService = inject(PdfService);
  private projetoService = inject(ProjetoService);
  private usuarioService = inject(UsuarioService);
  private responsiveService = inject(ResponsiveService);
  private feedback = inject(FeedbackVisualService);

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  projeto = signal<ProjetoDetalhado>(this.criarModeloVazio(0));
  projetoId = Number(this.route.snapshot.paramMap.get('id'));



  temValor(valor?: string | null): boolean {
    if (!valor) return false;
    const texto = String(valor).trim();
    return texto !== '' && texto !== '-';
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const idParam = params.get('id');
      const id = Number(idParam);
      console.log('ID do projeto na rota:', idParam, 'convertido para:', id);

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
    if (statusNormalizado === 'rejeitado' || statusNormalizado === 'cancelado' || statusNormalizado === 'reprovado') {
      return 'vermelho';
    }
    if (statusNormalizado === 'finalizado' || statusNormalizado === 'concluido') return 'verde';
    return 'amarelo';
  }

  abrirRelatorioSubmissao(): void {
    const id = this.projeto().id;
    if (!Number.isFinite(id) || id <= 0) {
      return;
    }

    this.pdfService.abrirPdfProjeto(id).subscribe({
      error: () => {
        this.feedback.erro('Não foi possível gerar o PDF do projeto.');
      },
    });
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

  editarEResubmeter(): void {
    const id = this.projeto().id;
    if (!Number.isFinite(id) || id <= 0) {
      return;
    }
    this.router.navigate(['/painel/coordenador/cadastrar-projeto'], {
      queryParams: { editar: id },
    });
  }

  private carregarProjeto(id: number): void {
    console.log('Carregando projeto com ID:', id);
    this.projetoService.consultarPorId(id).subscribe({
      next: (projeto) => {
        console.log('Projeto carregado:', projeto.titulo, 'ID:', projeto.id);
        this.projeto.set(this.mapProjetoDetalhado(projeto));
        this.carregarDetalhesUsuarios(projeto);
      },
      error: () => {
        console.log('Erro ao carregar projeto com ID:', id);
        this.projeto.set(this.criarModeloVazio(id));
      },
    });
  }

  private mapProjetoDetalhado(projeto: Projeto): ProjetoDetalhado {
    const dadosCom = projeto.dadosComFinanciamento;
    const dadosSem = projeto.dadosSemFinanciamento;
    const palavrasChave = this.formatarPalavrasChave(
      dadosSem?.palavrasChave ?? dadosCom?.palavrasChave
    );

    const usuario = this.loginService.usuarioAutenticado();

    const anexos = this.mapAnexos(projeto);
    const temFinanciamento =
      projeto.tipoFinanciamento === EFinanciamento.COM_FINANCIAMENTO;
    const podeEditar =
      projeto.status === EStatusProjeto.REPROVADO
      || projeto.status === EStatusProjeto.REPROVADO_CONSELHO_CENTRO;

    return {
      id: Number(projeto.id ?? 0),
      titulo: projeto.titulo || '-',
      curso: '-',
      status: this.mapStatusLabel(projeto.status),
      podeEditar,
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
      feedback: projeto.feedback ?? '-',
      coordenadorNome: usuario?.nome || '-',
      coordenadorEmail: usuario?.email || '-',
      vigencia: this.formatarVigencia(projeto.dataInicio, projeto.dataFim),
      ultimaSubmissao: '-',
      centroLotacao: projeto.centroLotacao || '-',
      cursoVinculo: '-',
      programaPos: '-',
      gruposPesquisa: '-',
      agenciaFinanciadora: dadosCom?.agenciaFinanciadora ?? '-',
      valorFomento: dadosCom?.valorFinanciamento
        ? this.formatarMoeda(dadosCom.valorFinanciamento)
        : '-',
      envolveEtica: '-',
      equipe: this.mapEquipeBasica(projeto.membros ?? []),
      ods: this.mapOds(projeto.ods ?? []),
      anexos,
    };
  }

  private mapTipoProjetoLabel(tipo?: ETipoProjeto | null): string {
    if (!tipo) return '-';
    const labels: Record<ETipoProjeto, string> = {
      [ETipoProjeto.POS_GRADUACAO]: 'Pós-graduação',
      [ETipoProjeto.INSTITUCIONAL]: 'Institucional',
    };
    return labels[tipo] ?? String(tipo);
  }

  private mapFinanciamentoLabel(financiamento?: EFinanciamento | null): string {
    if (!financiamento) return '-';
    const labels: Record<EFinanciamento, string> = {
      [EFinanciamento.COM_FINANCIAMENTO]: 'Com financiamento',
      [EFinanciamento.SEM_FINANCIAMENTO]: 'Sem financiamento',
    };
    return labels[financiamento] ?? String(financiamento);
  }

  private carregarDetalhesUsuarios(projeto: Projeto): void {
    const coordenadorId = Number(projeto.coordenadorId ?? 0);
    const coordenador$ = coordenadorId
      ? this.usuarioService.consultarPorId(coordenadorId).pipe(
          catchError(() => of(null))
        )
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
          equipe: equipe.length ? equipe : atual.equipe,
        }));
      },
    });
  }

  private mapAnexos(projeto: Projeto): AnexoProjeto[] {
    const anexos: AnexoProjeto[] = [
      {
        nome: 'Relatório de Submissão (Automático)',
        descricao: 'Documento gerado pelo sistema.',
        acao: 'relatorio',
      },
    ];

    const arquivos = projeto.arquivos ?? [];
    if (!arquivos.length) {
      return anexos;
    }

    const basePorTipo: Record<ETipoArquivo, { nome: string; descricao: string }> = {
      [ETipoArquivo.ANEXO_EXTRA]: {
        nome: 'Anexo Extra',
        descricao: 'Documento adicional enviado no cadastro/edição do projeto.',
      },
      [ETipoArquivo.AGENCIA_FOMENTO]: {
        nome: 'Documento da Agência de Fomento',
        descricao: 'Documento enviado para projetos com financiamento.',
      },
      [ETipoArquivo.COMITE_ETICA]: {
        nome: 'Documento do Comitê de Ética',
        descricao: 'Documento enviado no cadastro/edição do projeto.',
      },
      [ETipoArquivo.ATA_APROVACAO_CENTRO]: {
        nome: 'Ata de Aprovação do Centro',
        descricao: 'Documento opcional enviado pelo Centro de Lotação.',
      },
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
        url: arquivo.url,
      });
    }

    return anexos;
  }

  private carregarEquipeDetalhada(
    membros: Array<{ usuarioId?: number | null; perfil?: string | null; cargaHoraria?: number | null; }>
  ) {
    if (!membros.length) {
      return of([]);
    }

    const requisicoes = membros.map((membro) => this.buscarMembroDetalhado(membro));
    return forkJoin(requisicoes).pipe(
      catchError(() => of([]))
    );
  }

  private buscarMembroDetalhado(membro: { usuarioId?: number | null; perfil?: string | null; cargaHoraria?: number | null; }) {
    const usuarioId = Number(membro?.usuarioId ?? 0);
    const cargaHoraria = this.formatarCargaHoraria(membro?.cargaHoraria);
    const papel = this.formatarPerfil(membro?.perfil);

    if (!usuarioId) {
      return of({
        nome: '-',
        papel,
        cpf: '-',
        curso: '-',
        cargaHoraria,
      });
    }

    return this.usuarioService.consultarPorId(usuarioId).pipe(
      map((usuario) => ({
        nome: usuario?.nome ?? `Usuario ${usuarioId}`,
        papel,
        cpf: usuario?.brasileiro?.cpf ?? usuario?.cpf ?? '-',
        curso:
          usuario?.matricula?.nomeCurso ??
          usuario?.titulacaoMaxima?.nomeCurso ??
          '-',
        cargaHoraria,
      })),
      catchError(() =>
        of({
          nome: `Usuario ${usuarioId}`,
          papel,
          cpf: '-',
          curso: '-',
          cargaHoraria,
        })
      )
    );
  }

  private mapEquipeBasica(
    membros: Array<{ usuarioId?: number | null; perfil?: string | null; cargaHoraria?: number | null; }>
  ): MembroEquipe[] {
    if (!membros.length) return [];
    return membros.map((membro) => {
      const usuarioId = Number(membro?.usuarioId ?? 0);
      return {
        nome: usuarioId ? `Usuario ${usuarioId}` : '-',
        papel: this.formatarPerfil(membro?.perfil),
        cpf: '-',
        curso: '-',
        cargaHoraria: this.formatarCargaHoraria(membro?.cargaHoraria),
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
          cor: referencia?.cor ?? '#6577a6',
        };
      })
      .filter((item): item is OdsVinculo => item !== null);
  }

  private mapStatusLabel(status?: EStatusProjeto): string {
    if (!status) return '-';

    const labels: Record<EStatusProjeto, string> = {
      [EStatusProjeto.CANCELADO]: 'Cancelado',
      [EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_PROGRAMA]: 'Aguardando avaliaÃ§Ã£o do programa',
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
      currency: 'BRL',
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
      podeEditar: false,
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
      feedback: '-',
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
    };
  }

}
