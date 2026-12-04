import { Component, inject } from '@angular/core';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { ResponsiveService } from '../../../utils/responsive.service';
import { NotificoesAlunoService } from './notificoes-aluno.service';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

export type NotificacaoAluno = {
  id?: number;
  userId?: number 
  titulo: string;
  texto?: string;
  status: 'UNREAD' | 'READ'
  criadoEm?: string
  link?: string;
};

@Component({
  selector: 'app-notificoes-aluno',
  imports: [SidebarComponent, MenuMobileComponent],
  templateUrl: './notificoes-aluno.component.html',
  styleUrl: './notificoes-aluno.component.scss'
})
export class NotificoesAlunoComponent {
  private responsiveService = inject(ResponsiveService);
  private router = inject(Router);
  private notificacoesService = inject(NotificoesAlunoService);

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
  notificacoes: NotificacaoAluno[] = [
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

  marcarComoLida(notificacao: NotificacaoAluno): void {
    if (!notificacao.id) return;
    this.notificacoesService.marcarComoLida(notificacao.id);
  }

  // Vou adicionar a lógica dos links depois

  verDetalhes(notificacao: NotificacaoAluno): void {
    if (!notificacao.link) return;
    this.router.navigateByUrl(notificacao.link);
  }

}
