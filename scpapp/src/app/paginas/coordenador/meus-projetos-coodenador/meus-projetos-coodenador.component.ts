import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, forkJoin, map, of } from 'rxjs';
import { ResponsiveService } from '../../../utils/responsive.service';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { FeedbackVisualService } from '../../compartilhado/notificacoes/feedback-visual.service';
import { PdfService } from '../../compartilhado/pdf/pdf.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { EStatusProjeto, Projeto } from '../../compartilhado/projetos/projetos';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';

type MembroEquipeModal = {
  id: number;
  nome: string;
  papel: string;
  cpf: string;
  curso: string;
  cargaHoraria: string;
};

type DetalhesProjetoModal = {
  resumo?: string;
  palavrasChave?: string;
  objetivos?: string;
  metodologia?: string;
  agenciaFinanciadora?: string;
  valorFomento?: string;
};

// export interface MembroEquipe {
//   nomeCompleto: string;
//   papel: string;
//   cpf: string;
//   curso: string;
// }
// export interface Projeto {
//   id: number;
//   titulo: string;
//   curso: string;
//   status: string; // Ex: 'Em andamento', 'Em revisão', 'Rejeitado', 'Avaliado', 'Finalizado'
//   vigencia: string;
//   resumo?: string;
//   objetivos?: string;
//   metodologia?: string;
//   equipe?: MembroEquipe[];
//   temImagem?: boolean;
// }

@Component({
  selector: 'app-meus-projetos-coodenador',
  standalone: true,
  imports: [CommonModule, SidebarComponent, MenuMobileComponent],
  templateUrl: './meus-projetos-coodenador.component.html',
  styleUrl: './meus-projetos-coodenador.component.scss'
})
export class MeusProjetosCoodenadorComponent implements OnInit {
  private router = inject(Router);
  private projetoService = inject(ProjetoService);
  private loginService = inject(LoginService);
  private pdfService = inject(PdfService);
  private usuarioService = inject(UsuarioService);
  private feedback = inject(FeedbackVisualService);
  private coordenadorId = 0;

  // Controle de navegação das abas
  abaAtual: string = 'visao-geral';

  termoBusca = '';

  projetos: Projeto[] = [];
  ultimoRascunhoId: number | null = null;

  projetoEmModal?: Projeto;
  projetoEquipeEmModal?: Projeto;
  detalhesProjetoModal?: DetalhesProjetoModal;
  equipeDetalhada: MembroEquipeModal[] = [];
  carregandoEquipe = false;

  constructor(private responsiveService: ResponsiveService) { }

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  ngOnInit(): void {
    this.coordenadorId = Number(this.loginService.usuarioAutenticado().id ?? 0);
    this.carregarUltimoRascunho();
    this.consultarMeusProjetos();
  }

  // Filtros para o Dashboard (Visão Geral - Cards)
  get projetosFiltrados() {
    const termo = this.termoBusca.trim().toLowerCase();
    if (!termo) return this.projetos;

    return this.projetos.filter((p) => {
      return `${p.titulo} ${p.centroLotacao}`.toLowerCase().includes(termo);
    });
  }


  get projetosAndamento() {
    return this.projetosFiltrados.filter((p) => p.status === EStatusProjeto.EM_ANDAMENTO || p.status === EStatusProjeto.APROVADO);
  }
  get projetosRevisao() {
    return this.projetosFiltrados.filter((p) => p.status === EStatusProjeto.AGUARDANDO_VALIDACAO
      || p.status === EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO
      || p.status === EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_PROGRAMA);
  }
  get projetosRejeitados() {
    return this.projetosFiltrados.filter((p) => p.status === EStatusProjeto.REPROVADO || p.status === EStatusProjeto.REPROVADO_CONSELHO_CENTRO || p.status === EStatusProjeto.REPROVADO_CONSELHO_PROGRAMA);
  }

  // Filtro Dinâmico para a Tabela (Lista detalhada)
  get projetosDaAbaAtual() {
    if (this.abaAtual === 'visao-geral') return [];

    const statusMap: Record<string, EStatusProjeto[]> = {
      andamento: [
        EStatusProjeto.EM_ANDAMENTO,
        EStatusProjeto.APROVADO
      ],
      revisao: [
        EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO,
        EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_PROGRAMA,
        EStatusProjeto.AGUARDANDO_VALIDACAO,
      ],
      avaliados: [
        EStatusProjeto.APROVADO,
        EStatusProjeto.REPROVADO,
        EStatusProjeto.REPROVADO_CONSELHO_CENTRO,
        EStatusProjeto.REPROVADO_CONSELHO_PROGRAMA,
      ],
      finalizados: [EStatusProjeto.CONCLUIDO],
    };

    const statusFiltro = statusMap[this.abaAtual] ?? [];
    return this.projetosFiltrados.filter((p) => !!p.status && statusFiltro.includes(p.status));
  }

  // Função para trocar de aba clicando no menu
  setAba(aba: string) {
    this.abaAtual = aba;
  }

  abrirModalProjeto(projeto: Projeto): void {
    this.projetoEmModal = projeto;
    this.detalhesProjetoModal = this.mapDetalhesModal(projeto);
  }

  fecharModalProjeto(): void {
    this.projetoEmModal = undefined;
    this.detalhesProjetoModal = undefined;
  }

  abrirModalEquipe(projeto: Projeto): void {
    this.projetoEquipeEmModal = projeto;
    this.equipeDetalhada = [];
    this.carregarEquipeModal(projeto);
  }

  fecharModalEquipe(): void {
    this.projetoEquipeEmModal = undefined;
    this.equipeDetalhada = [];
    this.carregandoEquipe = false;
  }

  irParaDetalhes(projeto: Projeto): void {
    this.fecharModalProjeto();
    this.router.navigate(['/painel/coordenador/detalhes', projeto.id]);
  }

  irParaAnexos(projeto: Projeto): void {
    this.router.navigate(['/painel/coordenador/anexos', projeto.id]);
  }

  continuarUltimoRascunho(): void {
    if (!this.ultimoRascunhoId) return;
    this.router.navigate(['/painel/coordenador/cadastrar-projeto'], {
      queryParams: { rascunho: this.ultimoRascunhoId },
    });
  }

  gerarPdf(projeto: Projeto): void {
    if (!projeto?.id || projeto.id <= 0) {
      return;
    }

    this.pdfService.abrirPdfProjeto(projeto.id).subscribe({
      error: () => {
        this.feedback.erro('Não foi possível gerar o PDF do projeto.');
      },
    });
  }

  private mapDetalhesModal(projeto: Projeto): DetalhesProjetoModal {
    const dadosCom = projeto.dadosComFinanciamento;
    const dadosSem = projeto.dadosSemFinanciamento;

    const palavrasChave = this.formatarPalavrasChave(
      dadosSem?.palavrasChave ?? dadosCom?.palavrasChave
    );

    return {
      resumo: dadosSem?.resumo ?? dadosCom?.resumo ?? undefined,
      palavrasChave,
      objetivos: dadosSem?.objetivos ?? undefined,
      metodologia: dadosSem?.metodologia ?? undefined,
      agenciaFinanciadora: dadosCom?.agenciaFinanciadora ?? undefined,
      valorFomento:
        typeof dadosCom?.valorFinanciamento === 'number'
          ? this.formatarMoeda(dadosCom.valorFinanciamento)
          : undefined,
    };
  }

  private carregarEquipeModal(projeto: Projeto): void {
    const membros = projeto.membros ?? [];
    if (!membros.length) {
      this.equipeDetalhada = [];
      return;
    }

    this.carregandoEquipe = true;
    const requisicoes = membros.map((membro, index) => this.mapMembroEquipe(membro, index));

    forkJoin(requisicoes).subscribe({
      next: (resposta) => {
        console.log(resposta);
        this.equipeDetalhada = resposta;
      },
      error: () => {
        this.equipeDetalhada = [];
        this.carregandoEquipe = false;
      },
      complete: () => {
        this.carregandoEquipe = false;
      },
    });
  }

  public formatarVigencia(inicio?: string, fim?: string): string {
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

  private formatarPalavrasChave(palavras?: string[] | null): string | undefined {
    if (!palavras?.length) return undefined;
    const filtradas = palavras.map((item) => item.trim()).filter(Boolean);
    return filtradas.length ? filtradas.join(', ') : undefined;
  }

  private formatarMoeda(valor: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(valor);
  }

  private mapMembroEquipe(membro: any, index: number) {
    const usuarioId = Number(membro?.usuarioId ?? 0);
    const papel = this.formatarPerfil(membro?.perfil);
    const cargaHoraria = this.formatarCargaHoraria(membro?.cargaHoraria);

    if (!usuarioId) {
      return of({
        id: -(index + 1),
        nome: '-',
        papel,
        cpf: '-',
        curso: '-',
        cargaHoraria,
      });
    }

    return this.usuarioService.consultarPorId(usuarioId).pipe(
      map((usuario) => ({
        id: usuarioId,
        nome: usuario?.nome ?? `Usuário ${usuarioId}`,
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
          id: usuarioId,
          nome: `Usuário ${usuarioId}`,
          papel,
          cpf: '-',
          curso: '-',
          cargaHoraria,
        })
      )
    );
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

  private consultarMeusProjetos() {
    this.projetoService.consultar(this.termoBusca).subscribe({
      next: (resposta: Projeto[] | { content?: Projeto[] }) => {

        const lista = Array.isArray(resposta) ? resposta : resposta.content ?? [];
        console.log('Lista de projetos:', lista);

        const publicados = lista.filter(
          (p) => {
            const temStatus = !!p.status;
            console.log('Publicados:', p, temStatus);
            return temStatus;
          }
        );

        this.projetos = this.coordenadorId > 0
          ? publicados.filter((p) => p.coordenadorId === this.coordenadorId)
          : publicados;
      }
    })
  }

  private carregarUltimoRascunho(): void {
    if (!this.coordenadorId) return;
    const chave = `rascunho_projeto_${this.coordenadorId}`;
    const salvo = Number(localStorage.getItem(chave));
    this.ultimoRascunhoId = Number.isFinite(salvo) && salvo > 0 ? salvo : null;
  }
}
