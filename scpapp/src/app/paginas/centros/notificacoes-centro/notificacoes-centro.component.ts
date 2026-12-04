import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { NotificacoesCentroService } from './notificacoes-centro.service';
import { MenuMobileComponent } from "../../autenticacao/componentes/menu-mobile/menu-mobile.component";
import { SidebarComponent } from "../../autenticacao/componentes/sidebar/sidebar.component";
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ResponsiveService } from '../../../utils/responsive.service';

export type NotificacaoCentro = {
  id?: number;
  userId?: number 
  titulo: string;
  texto?: string;
  status: 'UNREAD' | 'READ'
  criadoEm?: string
  link?: string;
};

@Component({
  selector: 'app-notificacoes-centro',
  standalone: true,
  imports: [CommonModule, MenuMobileComponent, SidebarComponent],
  templateUrl: './notificacoes-centro.component.html',
  styleUrl: './notificacoes-centro.component.scss'
})
export class NotificacoesCentroComponent implements OnInit, OnDestroy {
  private responsiveService = inject(ResponsiveService);
  private router = inject(Router);
  private notificacoesService = inject(NotificacoesCentroService);

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  private sub?: Subscription;

  ngOnInit(): void {
    this.notificacoesService.carregarPendentes();
    this.notificacoesService.conectar();
    this.sub = this.notificacoesService.notificacoes$.subscribe((lista) => {
      this.notificacoes = lista;
    });


  }
  // Placeholder: a lógica real será adicionada depois.
  notificacoes: NotificacaoCentro[] = [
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

  marcarComoLida(notificacao: NotificacaoCentro): void {
    if (!notificacao.id) return;
    this.notificacoesService.marcarComoLida(notificacao.id);
  }

  // Vou adicionar a lógica dos links depois

  verDetalhes(notificacao: NotificacaoCentro): void {
    if (!notificacao.link) return;
    this.router.navigateByUrl(notificacao.link);
  }
}
