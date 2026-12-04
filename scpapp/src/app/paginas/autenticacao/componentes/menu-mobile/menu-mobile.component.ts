import { CommonModule } from '@angular/common';
import {
  AfterViewChecked,
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  ViewChild,
  computed,
  inject,
  signal
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { rotaPainelEstaAtiva } from '../navegacao-painel.utils';
import { LoginService } from '../../../compartilhado/login/login.service';
import { ResponsiveService } from '../../../../utils/responsive.service';
import { ehPerfilCentroOuPrograma, obterBasePainelPorTipo } from '../../../compartilhado/usuarios/tipo-usuario.utils';

@Component({
  selector: 'app-menu-mobile',
  imports: [CommonModule, RouterLink],
  templateUrl: './menu-mobile.component.html',
  styleUrl: './menu-mobile.component.scss'
})
export class MenuMobileComponent implements AfterViewInit, AfterViewChecked {
  @ViewChild('navList') navList?: ElementRef<HTMLElement>;

  private loginService = inject(LoginService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  mostrarHintEsquerda = signal(false);
  mostrarHintDireita = signal(false);
  private precisaCentralizarAtivo = false;

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  constructor(private responsiveService: ResponsiveService) {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.precisaCentralizarAtivo = true;
        queueMicrotask(() => this.atualizarIndicadorRolagem());
      });
  }

  ngAfterViewInit(): void {
    this.precisaCentralizarAtivo = true;
    queueMicrotask(() => {
      this.centralizarItemAtivo();
      this.atualizarIndicadorRolagem();
    });
  }

  ngAfterViewChecked(): void {
    if (!this.precisaCentralizarAtivo) return;
    this.precisaCentralizarAtivo = false;
    this.centralizarItemAtivo();
  }

  @HostListener('window:resize')
  aoRedimensionar(): void {
    this.atualizarIndicadorRolagem();
  }

  tipoUsuario = computed(() => String(this.loginService.usuarioAutenticado().tipo ?? '').trim().toLowerCase());

  basePath = computed(() => {
    return obterBasePainelPorTipo(this.tipoUsuario());
  });

  homeLink = computed(() => {
    const base = this.basePath();
    if (base === '/painel') {
      return '/painel';
    }
    return `${base}/home`;
  });

  itensMenu = computed(() => {
    const tipo = this.tipoUsuario();
    const base = this.basePath();

    if (tipo === 'coordenador') {
      return [
        { label: 'Home', link: `${base}/home`, icon: '/icon-home.png' },
        { label: 'Projetos', link: `${base}/meus-projetos`, icon: '/icon-pasta.png' },
        { label: 'Criar', link: `${base}/cadastrar-projeto`, icon: '/Folder-Add--Streamline-Ultimate.png' },
        { label: 'Notificações', link: `${base}/notificacoes`, icon: '/notificacao.png' },
        { label: 'Relatórios', link: `${base}/relatorios`, icon: '/Data-File-Graph--Streamline-Ultimate.png' },
        { label: 'Perfil', link: `${base}/perfil`, icon: '/icon-perfil.png' },
        { label: 'Editar', link: `${base}/editar-perfil`, icon: '/configuracoes.png' },
      ];
    }

    if (tipo === 'gestor') {
      return [
        { label: 'Home', link: `${base}/home`, icon: '/icon-home.png' },
        { label: 'Painel', link: `${base}/painel`, icon: '/Single-Neutral-Actions-Warning--Streamline-Ultimate.png' },
        { label: 'Projetos', link: `${base}/projetos`, icon: '/icon-pasta.png' },
        { label: 'Usuários', link: `${base}/usuarios`, icon: '/Multiple-Neutral-1--Streamline-Ultimate.png' },
        { label: 'Notificações', link: `${base}/notificacoes`, icon: '/notificacao.png' },
        { label: 'Relatórios', link: `${base}/relatorios`, icon: '/Data-File-Graph--Streamline-Ultimate.png' },
        { label: 'Perfil', link: `${base}/perfil`, icon: '/icon-perfil.png' },
      ];
    }

    if (tipo === 'colaborador') {
      return [
        { label: 'Home', link: `${base}/home`, icon: '/icon-home.png' },
        { label: 'Projetos', link: `${base}/projetos`, icon: '/icon-pasta.png' },
        { label: 'Perfil', link: `${base}/perfil`, icon: '/icon-perfil.png' },
        { label: 'Editar', link: `${base}/editar-perfil`, icon: '/configuracoes.png' },
      ];
    }

    if (ehPerfilCentroOuPrograma(tipo)) {
      return [
        { label: 'Home', link: `${base}/home`, icon: '/icon-home.png' },
        { label: 'Projetos', link: `${base}/projetos`, icon: '/icon-pasta.png' },
        { label: 'Notificações', link: `${base}/notificacoes`, icon: '/notificacao.png' },
        { label: 'Perfil', link: `${base}/perfil`, icon: '/icon-perfil.png' },
      ];
    }

    return [
      { label: 'Home', link: '/painel', icon: '/icon-home.png' },
    ];
  });

  onNavScroll(): void {
    this.atualizarIndicadorRolagem();
  }

  isAt(link: string): boolean {
    return rotaPainelEstaAtiva(link, this.router.url ?? '');
  }

  private atualizarIndicadorRolagem(): void {
    const nav = this.navList?.nativeElement;
    if (!nav) {
      this.mostrarHintEsquerda.set(false);
      this.mostrarHintDireita.set(false);
      return;
    }

    const temOverflow = nav.scrollWidth - nav.clientWidth > 4;
    if (!temOverflow) {
      this.mostrarHintEsquerda.set(false);
      this.mostrarHintDireita.set(false);
      return;
    }

    const estaNoInicio = nav.scrollLeft <= 6;
    const chegouAoFim = nav.scrollLeft + nav.clientWidth >= nav.scrollWidth - 6;

    this.mostrarHintEsquerda.set(!estaNoInicio);
    this.mostrarHintDireita.set(!chegouAoFim);
  }

  private centralizarItemAtivo(): void {
    const nav = this.navList?.nativeElement;
    const ativo = nav?.querySelector<HTMLElement>('a.ativo');

    if (!nav || !ativo) return;

    const posicaoDesejada = ativo.offsetLeft - (nav.clientWidth / 2) + (ativo.clientWidth / 2);
    nav.scrollTo({
      left: Math.max(0, posicaoDesejada),
      behavior: 'smooth',
    });
  }
}
