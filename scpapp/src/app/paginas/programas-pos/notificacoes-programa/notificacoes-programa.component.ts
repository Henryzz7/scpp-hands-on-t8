import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { MenuMobileComponent } from "../../autenticacao/componentes/menu-mobile/menu-mobile.component";
import { SidebarComponent } from "../../autenticacao/componentes/sidebar/sidebar.component";
import { ResponsiveService } from '../../../utils/responsive.service';
import { NotificacoesProgramaService } from './notificacoes-programa.service';

export type NotificacaoPrograma = {
  id?: number;
  userId?: number;
  titulo: string;
  texto?: string;
  status: 'UNREAD' | 'READ';
  criadoEm?: string;
  link?: string;
};

@Component({
  selector: 'app-notificacoes-programa',
  standalone: true,
  imports: [CommonModule, MenuMobileComponent, SidebarComponent],
  templateUrl: './notificacoes-programa.component.html',
  styleUrl: './notificacoes-programa.component.scss'
})
export class NotificacoesProgramaComponent implements OnInit, OnDestroy {
  private responsiveService = inject(ResponsiveService);
  private router = inject(Router);
  private notificacoesService = inject(NotificacoesProgramaService);

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  private sub?: Subscription;
  notificacoes: NotificacaoPrograma[] = [];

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

  marcarComoLida(notificacao: NotificacaoPrograma): void {
    if (!notificacao.id) return;
    this.notificacoesService.marcarComoLida(notificacao.id);
  }

  verDetalhes(notificacao: NotificacaoPrograma): void {
    if (!notificacao.link) return;
    this.router.navigateByUrl(notificacao.link);
  }
}