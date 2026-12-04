import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { ResponsiveService } from '../../../utils/responsive.service';
import { NotificacoesCoordenadorService, NotificacaoCoordenador } from './notificacoes-coordenador.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-notificacoes-coordenador',
  standalone: true,
  imports: [CommonModule, SidebarComponent, MenuMobileComponent],
  templateUrl: './notificacoes-coordenador.component.html',
  styleUrl: './notificacoes-coordenador.component.scss',
})
export class NotificacoesCoordenadorComponent implements OnInit, OnDestroy {
  constructor(
    private responsiveService: ResponsiveService,
    private notificacoesService: NotificacoesCoordenadorService
  ) {}

  private sub?: Subscription;

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  notificacoes: NotificacaoCoordenador[] = [];

  ngOnInit(): void {
    this.notificacoesService.carregarPendentes();
    this.notificacoesService.conectar();
    this.sub = this.notificacoesService.notificacoes$.subscribe((lista) => {
      this.notificacoes = lista;
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  marcarComoLida(notificacao: NotificacaoCoordenador): void {
    if (!notificacao.id) return;
    this.notificacoesService.marcarComoLida(notificacao.id);
  }
}
