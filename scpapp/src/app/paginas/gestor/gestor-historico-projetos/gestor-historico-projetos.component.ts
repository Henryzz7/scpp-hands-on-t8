import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ResponsiveService } from '../../../utils/responsive.service';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { EStatusProjeto, Projeto } from '../../compartilhado/projetos/projetos';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';

type FiltroContexto = 'avaliacao' | 'encerramento' | '';

@Component({
  selector: 'app-gestor-historico-projetos',
  imports: [CommonModule, SidebarComponent, MenuMobileComponent, RouterLink],
  templateUrl: './gestor-historico-projetos.component.html',
  styleUrl: './gestor-historico-projetos.component.scss'
})
export class GestorHistoricoProjetosComponent implements OnInit {
  private projetoService = inject(ProjetoService);
  private usuarioService = inject(UsuarioService);
  private route = inject(ActivatedRoute);
  private responsiveService = inject(ResponsiveService);

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  projetos: Projeto[] = [];
  projetosFiltrados: Projeto[] = [];
  anosDisponiveis: number[] = [];

  carregando = false;
  erro = '';

  termoBusca = '';
  statusSelecionado: EStatusProjeto | 'TODOS' = 'TODOS';
  anoSelecionado = 'TODOS';
  
  // Adicione junto das outras variáveis de estado do filtro
  outrosSelecionado = 'OUTROS';

  filtroContexto: FiltroContexto = '';

  private coordenadoresPorId = new Map<number, string>();

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const filtro = params.get('filtro');
      this.filtroContexto = filtro === 'avaliacao' || filtro === 'encerramento' ? filtro : '';
      this.aplicarFiltros();
    });

    this.carregarProjetos();
  }


  // Atualize a assinatura do método
  filtrar(termo: string, status: string, ano: string, outros: string): void {
    this.termoBusca = String(termo ?? '').trim();
    this.statusSelecionado = status === 'TODOS' ? 'TODOS' : (status as EStatusProjeto);
    this.anoSelecionado = ano || 'TODOS';
    this.outrosSelecionado = outros || 'OUTROS'; // Recebe o novo valor
    
    this.carregarProjetos(this.termoBusca);
  }

  carregarProjetos(termoBusca?: string): void {
    this.carregando = true;
    this.erro = '';

    const termoBuscaNormalizado = termoBusca?.trim() || undefined;

    this.projetoService.consultar(termoBuscaNormalizado).subscribe({
      next: (projetos) => {
        this.projetos = projetos;
        this.anosDisponiveis = this.extrairAnos(projetos);
        this.aplicarFiltros();
        this.carregarCoordenadores(projetos);
      },
      error: () => {
        this.erro = 'Não foi possível carregar o histórico de projetos.';
        this.projetos = [];
        this.projetosFiltrados = [];
        this.anosDisponiveis = [];
        this.carregando = false;
      },
      complete: () => {
        this.carregando = false;
      },
    });
  }

  aplicarFiltros(): void {
    this.projetosFiltrados = this.projetos
      .filter((projeto) => this.filtrarPorContexto(projeto))
      .filter((projeto) => this.filtrarPorTermo(projeto))
      .filter((projeto) => this.filtrarPorStatus(projeto))
      .filter((projeto) => this.filtrarPorAno(projeto))
      .filter((projeto) => this.filtrarPorIncluiPcd(projeto)); 
  }

  getCoordenadorLabel(coordenadorId?: number): string {
    const id = Number(coordenadorId ?? 0);
    if (!id) return '-';
    return this.coordenadoresPorId.get(id) ?? `#${id}`;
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

  formatarDataPtBr(valor?: string): string {
    if (!valor) return '-';
    const partes = valor.split('-').map((v) => Number(v));
    if (partes.length !== 3 || partes.some((v) => Number.isNaN(v))) return valor;

    const data = new Date(partes[0], partes[1] - 1, partes[2]);
    if (Number.isNaN(data.getTime())) return valor;
    return new Intl.DateTimeFormat('pt-BR').format(data);
  }

  private extrairAnos(projetos: Projeto[]): number[] {
    const anos = projetos
      .map((projeto) => new Date(projeto.dataInicio).getFullYear())
      .filter((ano) => !Number.isNaN(ano));

    return [...new Set(anos)].sort((a, b) => b - a);
  }

  private filtrarPorContexto(projeto: Projeto): boolean {
    if (this.filtroContexto === 'avaliacao') {
      return projeto.status === EStatusProjeto.AGUARDANDO_VALIDACAO;
    }

    if (this.filtroContexto === 'encerramento') {
      return projeto.status === EStatusProjeto.CONCLUIDO || projeto.status === EStatusProjeto.CANCELADO;
    }

    return true;
  }

  private filtrarPorTermo(projeto: Projeto): boolean {
    const termo = this.termoBusca.trim().toLowerCase();
    if (!termo) {
      return true;
    }
    return projeto.titulo.toLowerCase().includes(termo);
  }

  private filtrarPorStatus(projeto: Projeto): boolean {
    if (this.statusSelecionado === 'TODOS') {
      return true;
    }
    return projeto.status === this.statusSelecionado;
  }

  private filtrarPorAno(projeto: Projeto): boolean {
    if (this.anoSelecionado === 'TODOS') {
      return true;
    }
    return String(new Date(projeto.dataInicio).getFullYear()) === this.anoSelecionado;
  }

  private filtrarPorIncluiPcd(projeto: Projeto): boolean {
    // Se o usuário selecionou 'PCD' no dropdown, só retorna projetos onde incluiPcd é true
    if (this.outrosSelecionado === 'PCD') {
      return projeto.incluiPcd === true;
    }
    // Caso contrário ('OUTROS'), ignora o filtro e retorna todos
    return true;
  }

  private carregarCoordenadores(projetos: Projeto[]): void {
    const ids = [...new Set(projetos.map((p) => Number(p.coordenadorId ?? 0)).filter((id) => id > 0))];

    ids.forEach((id) => {
      if (this.coordenadoresPorId.has(id)) return;

      this.coordenadoresPorId.set(id, `#${id}`);
      this.usuarioService.consultarPorId(id).subscribe({
        next: (usuario) => this.coordenadoresPorId.set(id, usuario?.nome ?? `#${id}`),
        error: () => this.coordenadoresPorId.set(id, `#${id}`),
      });
    });
  }
}
