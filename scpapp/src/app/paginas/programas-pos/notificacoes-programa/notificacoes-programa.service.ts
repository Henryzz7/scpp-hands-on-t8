import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Client, StompSubscription, IMessage, StompHeaders } from '@stomp/stompjs';
import { BehaviorSubject } from 'rxjs';
import { environment } from '../../../../env/enviroment';
import { LoginService } from '../../compartilhado/login/login.service';
import { ToastNotificationService } from '../../compartilhado/notificacoes/toast-notification.service';
import type { NotificacaoPrograma } from './notificacoes-programa.component';

@Injectable({
  providedIn: 'root'
})
export class NotificacoesProgramaService {
  private http = inject(HttpClient);
  private loginService = inject(LoginService);
  private toastService = inject(ToastNotificationService);
  private api_url = `${environment.API_URL}/notificacoes`;

  private client: Client | null = null;
  private subscription: StompSubscription | null = null;
  private notificacoesSubject = new BehaviorSubject<NotificacaoPrograma[]>([]);
  notificacoes$ = this.notificacoesSubject.asObservable();
  private usuarioAtualId?: number;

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
      this.subscription = this.client?.subscribe('/user/queue/notifs', (message: IMessage) => {
        const body = JSON.parse(message.body) as Partial<NotificacaoPrograma>;
        if (!body.titulo || !body.texto) return;

        const chave = this.montarChave(body);
        const lista = this.notificacoesSubject.value;
        if (lista.some((item) => this.montarChave(item) === chave)) return;

        const nova: NotificacaoPrograma = {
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

    this.http.get<NotificacaoPrograma[]>(`${this.api_url}/${usuarioId}`, { params: { status: 'UNREAD' } })
      .subscribe({
        next: (lista) => {
          const atuais = this.notificacoesSubject.value;
          const chavesAtuais = new Set(atuais.map((a) => this.montarChave(a)));
          const novas: NotificacaoPrograma[] = [];
          const novasParaToast: NotificacaoPrograma[] = [];

          for (const item of lista) {
            const chave = this.montarChave(item);
            if (!chavesAtuais.has(chave)) { novas.push(item); }
            if (this.deveExibirToast(usuarioId, chave)) { novasParaToast.push(item); }
          }

          if (novas.length > 0) { this.notificacoesSubject.next([...novas, ...atuais]); }
          if (novasParaToast.length > 0) { [...novasParaToast].reverse().forEach((item) => this.exibirToast(item)); }
        }
      });
  }

  marcarComoLida(notificacaoId: number): void {
    const usuarioId = this.obterUsuarioId();
    if (!usuarioId) return;

    const notificacao = this.notificacoesSubject.value.find((item) => item.id === notificacaoId);

    this.http.patch<NotificacaoPrograma>(`${this.api_url}/${usuarioId}/${notificacaoId}/ler`, null).subscribe({
      next: () => {
        if (notificacao) {
          this.toastService.removerExibicaoPersistida(this.obterEscopoToast(usuarioId), this.montarChave(notificacao));
        }
        const listaAtual = this.notificacoesSubject.value;
        this.notificacoesSubject.next(listaAtual.filter((item) => item.id !== notificacaoId));
      }
    });
  }

  private montarChave(body: Partial<NotificacaoPrograma>) { return `${body.id ?? ''}|${body.titulo ?? ''}|${body.texto ?? ''}`; }

  private exibirToast(notificacao: Partial<NotificacaoPrograma>) {
    if (!notificacao.titulo && !notificacao.texto) return;
    this.toastService.exibirNotificacaoSistema(
      notificacao.titulo ?? 'Notificação',
      notificacao.texto ?? '',
      'PROGRAMA_POS'
    );
  }

  private obterUsuarioId(): number | null {
    const usuario = this.loginService.usuarioAutenticado();
    const id = usuario?.id;
    if (!id) return null;
    if (this.usuarioAtualId && this.usuarioAtualId !== id) { this.notificacoesSubject.next([]); }
    this.usuarioAtualId = id;
    return id;
  }

  private deveExibirToast(usuarioId: number, chave: string): boolean {
    const escopo = this.obterEscopoToast(usuarioId);
    if (this.toastService.jaFoiExibidaPersistida(escopo, chave)) return false;
    this.toastService.registrarExibicaoPersistida(escopo, chave);
    return true;
  }

  private obterEscopoToast(usuarioId: number): string { return `PROGRAMA_POS:${usuarioId}`; }
}