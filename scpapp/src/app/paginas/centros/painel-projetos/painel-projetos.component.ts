import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';

import { ResponsiveService } from '../../../utils/responsive.service';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { LoadingOverlayService } from '../../compartilhado/loading-overlay/loading-overlay.service';
import { LoginService } from '../../compartilhado/login/login.service';
import { FeedbackVisualService } from '../../compartilhado/notificacoes/feedback-visual.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { EStatusProjeto, Projeto } from '../../compartilhado/projetos/projetos';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';

@Component({
  selector: 'app-painel-projetos',
  imports: [MenuMobileComponent, SidebarComponent],
  templateUrl: './painel-projetos.component.html',
  styleUrl: './painel-projetos.component.scss'
})
export class PainelProjetosComponent implements OnInit {
  private projetoService = inject(ProjetoService);
  private loginService = inject(LoginService);
  private router = inject(Router);
  readonly loading = inject(LoadingOverlayService);
  private feedback = inject(FeedbackVisualService);
  private usuarioService = inject(UsuarioService);

  projetosSubmetidos: Projeto[] = [];
  private coordenadoresPorId = new Map<number, string>();
  usuario = this.loginService.usuarioAutenticado();

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  constructor(private responsiveService: ResponsiveService) {}

  ngOnInit(): void {
    this.consultarProjetosSubmetidos();
  }

  consultarProjetosSubmetidos(): void {
    this.projetoService.consultar().subscribe({
      next: (projetos) => {
        this.projetosSubmetidos = projetos.filter((projeto) => this.ehProjetoDoCentro(projeto));
        this.carregarCoordenadores(this.projetosSubmetidos);
      }
    });
  }

  getCoordenadorLabel(coordenadorId?: number): string {
    const id = Number(coordenadorId ?? 0);
    if (!id) return '-';
    return this.coordenadoresPorId.get(id) ?? `#${id}`;
  }

  abrirTelaAvaliacao(projeto: Projeto): void {
    if (!projeto.id) {
      this.feedback.aviso('Projeto sem identificador para avaliação.');
      return;
    }

    this.router.navigate(['/painel/centro/avaliar', projeto.id]);
  }

  abrirDetalhesProjeto(projeto: Projeto): void {
    if (!projeto.id) {
      this.feedback.aviso('Projeto sem identificador para abrir detalhes.');
      return;
    }

    this.router.navigate(['/painel/centro/detalhes', projeto.id]);
  }

  formatarDataPtBr(valor?: string): string {
    if (!valor) return '-';

    const data = new Date(valor);
    if (Number.isNaN(data.getTime())) {
      const partes = valor.split('-').map((v) => Number(v));
      if (partes.length === 3 && partes.every((v) => !Number.isNaN(v))) {
        const tentativa = new Date(partes[0], partes[1] - 1, partes[2]);
        if (!Number.isNaN(tentativa.getTime())) {
          return new Intl.DateTimeFormat('pt-BR').format(tentativa);
        }
      }
      return valor;
    }

    return new Intl.DateTimeFormat('pt-BR').format(data);
  }

  private ehProjetoDoCentro(projeto: Projeto): boolean {
    return (
      projeto.status === EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO &&
      this.normalizarTexto(projeto.centroLotacao) === this.normalizarTexto(this.usuario?.nome)
    );
  }

  private normalizarTexto(valor?: string | null): string {
    return String(valor ?? '').trim().toUpperCase();
  }

  private carregarCoordenadores(projetos: Projeto[]): void {
    const ids = [...new Set(projetos.map((p) => Number(p.coordenadorId ?? 0)).filter((id) => id > 0))];

    ids.forEach((id) => {
      if (this.coordenadoresPorId.has(id)) return;

      this.coordenadoresPorId.set(id, `#${id}`);
      this.usuarioService.consultarPorId(id).subscribe({
        next: (usuario) => {
          this.coordenadoresPorId.set(id, usuario?.nome ?? `#${id}`);
        },
        error: () => {
          this.coordenadoresPorId.set(id, `#${id}`);
        }
      });
    });
  }
}
