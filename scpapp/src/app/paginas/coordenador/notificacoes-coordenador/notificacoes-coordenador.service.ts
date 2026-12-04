import { inject, Injectable, OnDestroy } from '@angular/core';
import { environment } from '../../../../env/enviroment';
import { HttpClient } from '@angular/common/http';
import { Client, IMessage, StompSubscription, StompHeaders } from '@stomp/stompjs';
import { BehaviorSubject } from 'rxjs';
import { LoginService } from '../../compartilhado/login/login.service';
import { ToastNotificationService } from '../../compartilhado/notificacoes/toast-notification.service';

export interface NotificacaoCoordenador {
  id?: number;
  userId?: number;
  titulo: string;
  texto: string;
  status?: 'UNREAD' | 'READ';
  criadoEm?: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificacoesCoordenadorService implements OnDestroy {

  private http = inject(HttpClient);
  private loginService = inject(LoginService);
  private toastService = inject(ToastNotificationService);
  private api_url = `${environment.API_URL}/notificacoes`;

  private client: Client | null = null;
  private subscription: StompSubscription | null = null;
  private notificacoesSubject = new BehaviorSubject<NotificacaoCoordenador[]>([]);
  notificacoes$ = this.notificacoesSubject.asObservable();
  private usuarioAtualId?: number;

  // Conecta com o WebSocket e traz as notificações
  conectar(): void {
    if (this.client?.connected) return;

    const usuarioId = this.obterUsuarioId();
    if (!usuarioId) return;

    const token = sessionStorage.getItem('token');
    const wsUrl = `${environment.API_URL.replace('http', 'ws')}/ws-native?userId=${usuarioId}`;

    this.client = new Client({
      webSocketFactory: () => new WebSocket(wsUrl),
      reconnectDelay: 5000,
      connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
      debug: () => {}
    });

    this.client.onConnect = () => {
      console.log('[WS] conectado');
      this.subscription = this.client?.subscribe('/user/queue/notifs', (message: IMessage) => {
        const body = JSON.parse(message.body) as Partial<NotificacaoCoordenador>;
        if (!body.titulo || !body.texto) return;

        const chave = this.montarChave(body);
        const lista = this.notificacoesSubject.value;
        if (lista.some((item) => this.montarChave(item) === chave)) return;

        const nova: NotificacaoCoordenador = {
          id: body.id,
          userId: usuarioId,
          titulo: body.titulo,
          texto: body.texto,
          status: body.status ?? 'UNREAD',
          criadoEm: body.criadoEm
        };
        this.notificacoesSubject.next([nova, ...lista]);

        if (this.deveExibirToast(usuarioId, chave)) {
          this.exibirToast(nova);
        }
      }) ?? null;
    };

    this.client.onStompError = (frame) => {
      console.error('[WS] stomp error', frame.headers as StompHeaders, frame.body);
    };

    this.client.onWebSocketError = (ev) => {
      console.error('[WS] socket error', ev);
    };

    this.client.activate();
  }

  desconectar(): void {
    this.subscription?.unsubscribe();
    this.subscription = null;
    this.client?.deactivate();
    this.client = null;
  }

  carregarPendentes() {
    const usuarioId = this.obterUsuarioId();
    if (!usuarioId) return;

    this.http
      .get<NotificacaoCoordenador[]>(`${this.api_url}/${usuarioId}`, { params: { status: 'UNREAD' } })
      .subscribe({
        next: (lista) => {
          const atuais = this.notificacoesSubject.value;
          const chavesAtuais = new Set(atuais.map((a) => this.montarChave(a)));
          const novas: NotificacaoCoordenador[] = [];
          const novasParaToast: NotificacaoCoordenador[] = [];

          for (const item of lista) {
            const chave = this.montarChave(item);
            if (!chavesAtuais.has(chave)) {
              novas.push(item);
            }

            if (this.deveExibirToast(usuarioId, chave)) {
              novasParaToast.push(item);
            }
          }

          if (novas.length > 0) {
            this.notificacoesSubject.next([...novas, ...atuais]);
          }

          if (novasParaToast.length > 0) {
            [...novasParaToast].reverse().forEach((item) => this.exibirToast(item));
          }
        },
        error: (err) => console.error('[API] erro ao carregar notificações', err)
      });
  }

  marcarComoLida(notificacaoId: number): void {
    const usuarioId = this.obterUsuarioId();
    if (!usuarioId) return;

    const notificacao = this.notificacoesSubject.value.find((item) => item.id === notificacaoId);

    this.http.patch<NotificacaoCoordenador>(`${this.api_url}/${usuarioId}/${notificacaoId}/ler`, null).subscribe({
      next: () => {
        if (notificacao) {
          this.toastService.removerExibicaoPersistida(
            this.obterEscopoToast(usuarioId),
            this.montarChave(notificacao)
          );
        }
        const listaAtual = this.notificacoesSubject.value;
        this.notificacoesSubject.next(listaAtual.filter((item) => item.id !== notificacaoId));
      },
      error: (err) => console.error('[API] erro ao marcar notificação como lida', err)
    });
  }

  private montarChave(body: Partial<NotificacaoCoordenador>) {
    return `${body.id ?? ''}|${body.titulo ?? ''}|${body.texto ?? ''}`;
  }

  private exibirToast(notificacao: Partial<NotificacaoCoordenador>) {
    if (!notificacao.titulo && !notificacao.texto) return;
    this.toastService.exibirNotificacaoSistema(
      notificacao.titulo ?? 'Notificação',
      notificacao.texto ?? '',
      'COORDENADOR'
    );
  }

  private obterUsuarioId(): number | null {
    const usuario = this.loginService.usuarioAutenticado();
    const id = usuario?.id;
    if (!id) return null;

    if (this.usuarioAtualId && this.usuarioAtualId !== id) {
      this.notificacoesSubject.next([]);
    }

    this.usuarioAtualId = id;
    return id;
  }

  private deveExibirToast(usuarioId: number, chave: string): boolean {
    const escopo = this.obterEscopoToast(usuarioId);
    if (this.toastService.jaFoiExibidaPersistida(escopo, chave)) {
      return false;
    }

    this.toastService.registrarExibicaoPersistida(escopo, chave);
    return true;
  }

  private obterEscopoToast(usuarioId: number): string {
    return `COORDENADOR:${usuarioId}`;
  }

  ngOnDestroy(): void {
    this.desconectar();
  }
}
