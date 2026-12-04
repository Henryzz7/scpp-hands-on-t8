import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { ResponsiveService } from '../../../utils/responsive.service';
import { NotificacoesGestorService } from './notificacoes-gestor.service';
import { Subscription } from 'rxjs';

export type NotificacaoGestor = {
  id?: number;
  userId?: number 
  titulo: string;
  texto?: string;
  status: 'UNREAD' | 'READ'
  criadoEm?: string
  link?: string;
};

@Component({
  selector: 'app-notificacoes-gestor',
  standalone: true,
  imports: [CommonModule, SidebarComponent, MenuMobileComponent],
  templateUrl: './notificacoes-gestor.component.html',
  styleUrl: './notificacoes-gestor.component.scss',
})
export class NotificacoesGestorComponent implements OnInit, OnDestroy{
  private responsiveService = inject(ResponsiveService);
  private router = inject(Router);

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  private sub?: Subscription;

  constructor(
    private notificacoesService: NotificacoesGestorService
  ) {

  }

   ngOnInit(): void {
    this.notificacoesService.carregarPendentes();
    this.notificacoesService.conectar();
    this.sub = this.notificacoesService.notificacoes$.subscribe((lista) => {
      this.notificacoes = lista;
    });


  }
  // Placeholder: a lógica real será adicionada depois.
  notificacoes: NotificacaoGestor[] = [
    // {
    //   id: 'relatorio-final',
    //   mensagem: 'O coordenador Darcélio Soares submeteu o relatório final para o projeto “Web Academy”.',
    //   mensagemSecundaria: 'O projeto agora está pronto para sua análise e finalização.',
    //   link: '/painel/gestor/projetos',
    // },
  ];

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  marcarComoLida(notificacao: NotificacaoGestor): void {
    if (!notificacao.id) return;
    this.notificacoesService.marcarComoLida(notificacao.id);
  }

  // Vou adicionar a lógica dos links depois

  verDetalhes(notificacao: NotificacaoGestor): void {
    if (!notificacao.link) return;
    this.router.navigateByUrl(notificacao.link);
  }


}

