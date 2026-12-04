import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { FeedbackVisualService } from '../../compartilhado/notificacoes/feedback-visual.service';
import { PdfService } from '../../compartilhado/pdf/pdf.service';
import { EStatusProjeto, Projeto } from '../../compartilhado/projetos/projetos';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { ResponsiveService } from '../../../utils/responsive.service';

type PeriodoFiltro = 'TODOS' | 'ULTIMOS_7_DIAS' | 'ULTIMOS_30_DIAS' | 'ULTIMOS_90_DIAS' | 'ULTIMO_ANO';

type RelatorioLinha = {
  id: number;
  titulo: string;
  coordenadorId: number;
  status: EStatusProjeto | undefined;
  tipoRelatorio: 'Final' | 'Parcial';
  dataEnvio: Date | null;
  dataEnvioLabel: string;
  anoEnvio: number | null;
};

const PERIODOS: Array<{ id: PeriodoFiltro; label: string; dias: number | null }> = [
  { id: 'TODOS', label: 'Todo período...', dias: null },
  { id: 'ULTIMOS_7_DIAS', label: 'Últimos 7 dias', dias: 7 },
  { id: 'ULTIMOS_30_DIAS', label: 'Últimos 30 dias', dias: 30 },
  { id: 'ULTIMOS_90_DIAS', label: 'Últimos 90 dias', dias: 90 },
  { id: 'ULTIMO_ANO', label: 'Último ano', dias: 365 },
];

@Component({
  selector: 'app-gestor-relatorios',
  imports: [CommonModule, SidebarComponent, MenuMobileComponent, RouterLink],
  templateUrl: './gestor-relatorios.component.html',
  styleUrl: './gestor-relatorios.component.scss',
})
export class GestorRelatoriosComponent implements OnInit {
  private projetoService = inject(ProjetoService);
  private usuarioService = inject(UsuarioService);
  private pdfService = inject(PdfService);
  private responsiveService = inject(ResponsiveService);
  private feedback = inject(FeedbackVisualService);

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  carregando = false;
  erro = '';

  termoBusca = '';
  statusSelecionado: EStatusProjeto | 'TODOS' = 'TODOS';
  anoSelecionado: number | 'TODOS' = 'TODOS';
  periodoSelecionado: PeriodoFiltro = 'TODOS';

  anosDisponiveis: number[] = [];
  periodosDisponiveis = PERIODOS;

  relatorios: RelatorioLinha[] = [];
  relatoriosFiltrados: RelatorioLinha[] = [];

  private coordenadoresPorId = new Map<number, string>();

  ngOnInit(): void {
    this.carregarProjetos();
  }

  filtrar(termo: string, status: string, ano: string, periodo: string): void {
    this.termoBusca = String(termo ?? '').trim().toLowerCase();
    this.statusSelecionado = status === 'TODOS' ? 'TODOS' : (status as EStatusProjeto);
    this.anoSelecionado = this.parseAnoSelecionado(ano);
    this.periodoSelecionado = this.parsePeriodoSelecionado(periodo);
    this.aplicarFiltros();
  }

  getCoordenadorLabel(coordenadorId?: number): string {
    const id = Number(coordenadorId ?? 0);
    if (!id) return '-';
    return this.coordenadoresPorId.get(id) ?? `#${id}`;
  }

  getTipoRelatorio(status?: EStatusProjeto): 'Final' | 'Parcial' {
    if (status === EStatusProjeto.CONCLUIDO || status === EStatusProjeto.CANCELADO) return 'Final';
    return 'Parcial';
  }

  getStatusProjetoLabel(status?: EStatusProjeto): string {
    if (!status) return '-';
    if (status === EStatusProjeto.CONCLUIDO || status === EStatusProjeto.CANCELADO) return 'Encerrado';
    return 'Ativo';
  }

  getStatusProjetoClasse(status?: EStatusProjeto): string {
    if (!status) return 'status-neutro';
    if (status === EStatusProjeto.CONCLUIDO || status === EStatusProjeto.CANCELADO) return 'status-encerrado';
    return 'status-ativo';
  }

  get exibicaoInicio(): number {
    return this.relatoriosFiltrados.length ? 1 : 0;
  }

  get exibicaoFim(): number {
    return this.relatoriosFiltrados.length;
  }

  get totalResultados(): number {
    return this.relatoriosFiltrados.length;
  }

  emitirRelatorioPdf(id: number): void {
    if (!Number.isFinite(id) || id <= 0) return;

    this.pdfService.abrirPdfProjeto(id).subscribe({
      error: () => this.feedback.erro('Não foi possível gerar o PDF do projeto.'),
    });
  }

  private carregarProjetos(): void {
    this.carregando = true;
    this.erro = '';

    this.projetoService.consultar().subscribe({
      next: (projetos) => {
        this.relatorios = (projetos ?? [])
          .map((p) => this.mapRelatorio(p))
          .filter((p) => p.id > 0);

        this.atualizarAnosDisponiveis();
        this.aplicarFiltros();
        this.carregarCoordenadores(this.relatorios);
      },
      error: () => {
        this.erro = 'Não foi possível carregar os relatórios de projetos.';
        this.relatorios = [];
        this.relatoriosFiltrados = [];
        this.carregando = false;
      },
      complete: () => {
        this.carregando = false;
      },
    });
  }

  private aplicarFiltros(): void {
    this.relatoriosFiltrados = this.relatorios
      .filter((linha) => this.filtrarPorStatus(linha))
      .filter((linha) => this.filtrarPorTermo(linha))
      .filter((linha) => this.filtrarPorAno(linha))
      .filter((linha) => this.filtrarPorPeriodo(linha));
  }

  private filtrarPorStatus(linha: RelatorioLinha): boolean {
    if (this.statusSelecionado === 'TODOS') return true;
    return linha.status === this.statusSelecionado;
  }

  private filtrarPorTermo(linha: RelatorioLinha): boolean {
    if (!this.termoBusca) return true;
    return linha.titulo.toLowerCase().includes(this.termoBusca);
  }

  private filtrarPorAno(linha: RelatorioLinha): boolean {
    if (this.anoSelecionado === 'TODOS') return true;
    return linha.anoEnvio === this.anoSelecionado;
  }

  private filtrarPorPeriodo(linha: RelatorioLinha): boolean {
    if (this.periodoSelecionado === 'TODOS') return true;

    const periodo = PERIODOS.find((p) => p.id === this.periodoSelecionado);
    const dias = periodo?.dias ?? null;
    if (!dias) return true;

    if (!linha.dataEnvio) return false;

    const limite = new Date();
    limite.setHours(0, 0, 0, 0);
    limite.setDate(limite.getDate() - dias);

    return linha.dataEnvio >= limite;
  }

  private carregarCoordenadores(linhas: RelatorioLinha[]): void {
    const ids = [...new Set(linhas.map((p) => Number(p.coordenadorId ?? 0)).filter((id) => id > 0))];

    ids.forEach((id) => {
      if (this.coordenadoresPorId.has(id)) return;

      this.coordenadoresPorId.set(id, `#${id}`);
      this.usuarioService.consultarPorId(id).subscribe({
        next: (usuario) => this.coordenadoresPorId.set(id, usuario?.nome ?? `#${id}`),
        error: () => this.coordenadoresPorId.set(id, `#${id}`),
      });
    });
  }

  private mapRelatorio(projeto: Projeto): RelatorioLinha {
    const status = projeto.status;
    const tipoRelatorio = this.getTipoRelatorio(status);

    const dataEnvioRaw = tipoRelatorio === 'Final' ? projeto.dataFim : projeto.dataInicio;
    const dataEnvio = this.parseData(dataEnvioRaw);
    const anoEnvio = dataEnvio ? dataEnvio.getFullYear() : null;

    return {
      id: Number(projeto.id ?? 0),
      titulo: projeto.titulo,
      coordenadorId: Number(projeto.coordenadorId ?? 0),
      status,
      tipoRelatorio,
      dataEnvio,
      dataEnvioLabel: this.formatarDataHoraPtBr(dataEnvio),
      anoEnvio,
    };
  }

  private atualizarAnosDisponiveis(): void {
    const anos = this.relatorios
      .map((r) => r.anoEnvio)
      .filter((ano): ano is number => typeof ano === 'number' && !Number.isNaN(ano));

    this.anosDisponiveis = [...new Set(anos)].sort((a, b) => b - a);
  }

  private parseData(valor?: string | null): Date | null {
    if (!valor) return null;
    const data = new Date(valor);
    return Number.isNaN(data.getTime()) ? null : data;
  }

  private formatarDataHoraPtBr(data: Date | null): string {
    if (!data) return '00/00/0000 às 00:00h';

    const dia = new Intl.DateTimeFormat('pt-BR').format(data);
    const horas = String(data.getHours()).padStart(2, '0');
    const minutos = String(data.getMinutes()).padStart(2, '0');
    return `${dia} às ${horas}:${minutos}h`;
  }

  private parseAnoSelecionado(valor: string): number | 'TODOS' {
    if (!valor || valor === 'TODOS') return 'TODOS';
    const ano = Number(valor);
    if (!Number.isFinite(ano) || ano <= 0) return 'TODOS';
    return ano;
  }

  private parsePeriodoSelecionado(valor: string): PeriodoFiltro {
    const periodo = (valor ?? '').trim() as PeriodoFiltro;
    return PERIODOS.some((p) => p.id === periodo) ? periodo : 'TODOS';
  }
}

