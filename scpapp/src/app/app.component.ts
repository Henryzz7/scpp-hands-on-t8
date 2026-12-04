import { Component, DestroyRef, effect, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { NotificoesAlunoService } from './paginas/aluno/notificoes-aluno/notificoes-aluno.service';
import { NotificacoesCentroService } from './paginas/centros/notificacoes-centro/notificacoes-centro.service';
import { LoginService } from './paginas/compartilhado/login/login.service';
import { LoadingOverlayComponent } from './paginas/compartilhado/loading-overlay/loading-overlay.component';
import { ToastContainerComponent } from './paginas/compartilhado/notificacoes/toast-container.component';
import { ToastNotificationService } from './paginas/compartilhado/notificacoes/toast-notification.service';
import { ehPerfilCentro, ehPerfilPosGraduacao } from './paginas/compartilhado/usuarios/tipo-usuario.utils';
import { NotificacoesCoordenadorService } from './paginas/coordenador/notificacoes-coordenador/notificacoes-coordenador.service';
import { NotificacoesGestorService } from './paginas/gestor/notificacoes-gestor/notificacoes-gestor.service';
import { NotificacoesProgramaService } from './paginas/programas-pos/notificacoes-programa/notificacoes-programa.service';

type ServicoNotificacao = {
  carregarPendentes: () => void;
  conectar: () => void;
  desconectar: () => void;
};

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastContainerComponent, LoadingOverlayComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'scpapp';

  private loginService = inject(LoginService);
  private notificacaoAluno = inject(NotificoesAlunoService);
  private notificacaoCoordenador = inject(NotificacoesCoordenadorService);
  private notificacaoCentro = inject(NotificacoesCentroService);
  private notificacaoGestor = inject(NotificacoesGestorService);
  private notificacaoPrograma = inject(NotificacoesProgramaService);
  private toastService = inject(ToastNotificationService);
  private destroyRef = inject(DestroyRef);
  private alertaOriginal = typeof window !== 'undefined' ? window.alert.bind(window) : null;

  constructor() {
    this.configurarAlertGlobal();

    effect(() => {
      const usuario = this.loginService.usuarioAutenticado();
      this.desconectarTodos();

      const tipo = String(usuario?.tipo ?? '').trim().toUpperCase();
      if (!usuario?.id || !tipo) {
        this.toastService.limpar();
        return;
      }

      const servico = this.obterServicoPorTipo(tipo);
      if (!servico) return;

      servico.carregarPendentes();
      servico.conectar();
    });

    this.destroyRef.onDestroy(() => {
      this.desconectarTodos();
      this.restaurarAlertGlobal();
    });
  }

  private configurarAlertGlobal(): void {
    if (typeof window === 'undefined') return;

    window.alert = (message?: unknown) => {
      const texto = this.normalizarMensagemAlerta(message);
      if (!texto) return;

      this.toastService.exibir({
        titulo: 'Aviso',
        texto,
        tipo: 'warning'
      });
    };
  }

  private restaurarAlertGlobal(): void {
    if (typeof window === 'undefined' || !this.alertaOriginal) return;
    window.alert = this.alertaOriginal;
  }

  private normalizarMensagemAlerta(message: unknown): string {
    if (message == null) return '';
    if (typeof message === 'string') return message.trim();
    if (message instanceof Error) return message.message.trim();

    try {
      return JSON.stringify(message).trim();
    } catch {
      return String(message).trim();
    }
  }

  private obterServicoPorTipo(tipo: string): ServicoNotificacao | null {
    if (ehPerfilCentro(tipo)) {
      return this.notificacaoCentro;
    }
    if (ehPerfilPosGraduacao(tipo)) {
      return this.notificacaoPrograma;
    }

    switch (tipo) {
      case 'COLABORADOR':
        return this.notificacaoAluno;
      case 'COORDENADOR':
        return this.notificacaoCoordenador;
      case 'GESTOR':
        return this.notificacaoGestor;
      default:
        return null;
    }
  }

  private desconectarTodos(): void {
    this.notificacaoAluno.desconectar();
    this.notificacaoCoordenador.desconectar();
    this.notificacaoCentro.desconectar();
    this.notificacaoGestor.desconectar();
    this.notificacaoPrograma.desconectar();
  }
}
