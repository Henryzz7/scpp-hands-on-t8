import { CommonModule } from '@angular/common';
import { Component, computed, ElementRef, HostListener, inject, signal, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { rotaPainelEstaAtiva } from '../navegacao-painel.utils';
import { FeedbackVisualService } from '../../../compartilhado/notificacoes/feedback-visual.service';
import { LoginService } from '../../../compartilhado/login/login.service';
import { ehPerfilCentroOuPrograma, obterBasePainelPorTipo } from '../../../compartilhado/usuarios/tipo-usuario.utils';

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  host: {
    class: 'side',
    '[class.aberta]': 'expandi()'
  }
})
export class SidebarComponent {
  expandi = signal(this.lerEstadoArmazenado());
  private loginService = inject(LoginService);
  private router = inject(Router);
  private feedback = inject(FeedbackVisualService);

  menuConfiguracoesAberto = signal(false);

  @ViewChild('btnConfiguracoes', { read: ElementRef })
  private btnConfiguracoes?: ElementRef<HTMLElement>;

  @ViewChild('menuConfiguracoes', { read: ElementRef })
  private menuConfiguracoes?: ElementRef<HTMLElement>;

  tipoUsuario = computed(() => String(this.loginService.usuarioAutenticado().tipo ?? '').trim().toLowerCase());

  basePath = computed(() => {
    return obterBasePainelPorTipo(this.tipoUsuario());
  });

  homeLink = computed(() => `${this.basePath()}/home`);

  projetosLink = computed(() => {
    const tipo = this.tipoUsuario();
    const base = this.basePath();

    if (tipo === 'coordenador') return `${base}/meus-projetos`;
    if (tipo === 'gestor' || tipo === 'colaborador' || ehPerfilCentroOuPrograma(tipo)) return `${base}/projetos`;

    return this.homeLink();
  });

  painelGestorLink = computed(() => `${this.basePath()}/painel`);
  usuariosLink = computed(() => `${this.basePath()}/usuarios`);
  criarProjetoLink = computed(() => `${this.basePath()}/cadastrar-projeto`);
  notificacoesLink = computed(() => `${this.basePath()}/notificacoes`);
  relatoriosLink = computed(() => `${this.basePath()}/relatorios`);

  perfilLink = computed(() => {
    const tipo = this.tipoUsuario();
    const base = this.basePath();
    if (tipo === 'coordenador' || tipo === 'colaborador' || tipo === 'gestor' || ehPerfilCentroOuPrograma(tipo)) return `${base}/perfil`;
    return this.homeLink();
  });

  editarPerfilLink = computed(() => {
    const tipo = this.tipoUsuario();
    const base = this.basePath();
    if (tipo === 'coordenador' || tipo === 'colaborador') return `${base}/editar-perfil`;
    return this.homeLink();
  });

  isCoordenador = computed(() => this.tipoUsuario() === 'coordenador');
  isGestor = computed(() => this.tipoUsuario() === 'gestor');
  // Notificações visíveis para todos os perfis
  podeVerNotificacoes = computed(() => true);
  podeEditarPerfil = computed(() => {
    const tipo = this.tipoUsuario();
    return tipo === 'coordenador' || tipo === 'colaborador';
  });

  toggleMenu(): void {
    this.menuConfiguracoesAberto.set(false);
    this.expandi.update((valor) => {
      const novo = !valor;
      sessionStorage.setItem('sidebar_expandida', String(novo));
      return novo;
    });
  }

  private lerEstadoArmazenado(): boolean {
    return sessionStorage.getItem('sidebar_expandida') === 'true';
  }

  private definirExpansao(valor: boolean): void {
    this.expandi.set(valor);
    sessionStorage.setItem('sidebar_expandida', String(valor));
  }

  telaPrincipal(): void {
    this.router.navigateByUrl(this.homeLink());
  }

  meusProjetos(): void {
    this.router.navigateByUrl(this.projetosLink());
  }

  painelGestor(): void {
    if (!this.isGestor()) return;
    this.router.navigateByUrl(this.painelGestorLink());
  }

  gerenciarUsuarios(): void {
    if (!this.isGestor()) return;
    this.router.navigateByUrl(this.usuariosLink());
  }

  criarProjeto(): void {
    if (!this.isCoordenador()) return;
    this.router.navigateByUrl(this.criarProjetoLink());
  }

  notificacoes(): void {
    if (!this.podeVerNotificacoes()) return;
    this.router.navigateByUrl(this.notificacoesLink());
  }

  relatorios(): void {
    if (!this.isCoordenador() && !this.isGestor()) return;
    this.router.navigateByUrl(this.relatoriosLink());
  }

  editarPerfil(): void {
    if (!this.podeEditarPerfil()) return;
    this.router.navigateByUrl(this.editarPerfilLink());
  }

  meuPerfil(): void {
    this.router.navigateByUrl(this.perfilLink());
  }

  abrirMeuPerfilMenu(): void {
    this.menuConfiguracoesAberto.set(false);
    this.meuPerfil();
  }

  abrirAjuda(): void {
    this.menuConfiguracoesAberto.set(false);
    this.feedback.info('Funcionalidade em desenvolvimento para a próxima sprint.');
  }

  logout(): void {
    this.menuConfiguracoesAberto.set(false);
    this.loginService.logout();
  }

  toggleMenuConfiguracoes(event?: MouseEvent): void {
    event?.stopPropagation();

    const vaiAbrir = !this.menuConfiguracoesAberto();
    if (vaiAbrir && !this.expandi()) {
      this.definirExpansao(true);
    }

    this.menuConfiguracoesAberto.set(vaiAbrir);
  }

  @HostListener('document:click', ['$event'])
  fecharMenuAoClicarFora(event: MouseEvent): void {
    if (!this.menuConfiguracoesAberto()) return;

    const alvo = event.target as Node | null;
    if (!alvo) {
      this.menuConfiguracoesAberto.set(false);
      return;
    }

    if (this.btnConfiguracoes?.nativeElement.contains(alvo)) return;
    if (this.menuConfiguracoes?.nativeElement.contains(alvo)) return;

    this.menuConfiguracoesAberto.set(false);
  }

  @HostListener('document:keydown', ['$event'])
  fecharMenuNoEscape(event: KeyboardEvent): void {
    if (event.key !== 'Escape') return;
    this.menuConfiguracoesAberto.set(false);
  }

  isAt(rota: string): boolean {
    return rotaPainelEstaAtiva(rota, this.router.url ?? '');
  }
}
