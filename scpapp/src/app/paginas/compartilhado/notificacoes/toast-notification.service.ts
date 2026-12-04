import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ToastTipo = 'info' | 'success' | 'warning' | 'error';
export type ToastPerfil = 'COLABORADOR' | 'COORDENADOR' | 'CENTRO_LOTACAO' | 'PROGRAMA_POS' | 'GESTOR';

export interface ToastPayload {
  titulo: string;
  texto: string;
  tipo?: ToastTipo;
  duracaoMs?: number;
}

export interface ToastNotification extends ToastPayload {
  id: number;
  tipo: ToastTipo;
  duracaoMs: number;
  criadoEm: number;
}

@Injectable({
  providedIn: 'root'
})
export class ToastNotificationService {
  private readonly limiteVisivel = 5;
  private readonly duracaoPadraoMs = 9000;
  private readonly limitePersistencia = 200;
  private readonly storagePrefix = 'toast_notificacao_exibida';
  private proximoId = 1;
  private temporizadores = new Map<number, ReturnType<typeof setTimeout>>();
  private toastsSubject = new BehaviorSubject<ToastNotification[]>([]);

  readonly toasts$ = this.toastsSubject.asObservable();

  exibirNotificacaoSistema(titulo: string, texto: string, perfil?: ToastPerfil): number {
    if (this.deveIgnorarMensagem(titulo, texto)) return -1;
    const mensagem = this.simplificarMensagem(titulo, texto, perfil);
    return this.exibir(mensagem);
  }

  exibir(payload: ToastPayload): number {
    const mensagemNormalizada = this.normalizarPayload(payload);
    const titulo = String(mensagemNormalizada.titulo ?? '').trim();
    const texto = String(mensagemNormalizada.texto ?? '').trim();
    if (!titulo && !texto) return -1;

    const toast: ToastNotification = {
      id: this.proximoId++,
      titulo: titulo || this.obterTituloPadrao(mensagemNormalizada.tipo),
      texto,
      tipo: mensagemNormalizada.tipo ?? this.inferirTipo(titulo, texto),
      duracaoMs: mensagemNormalizada.duracaoMs ?? this.duracaoPadraoMs,
      criadoEm: Date.now()
    };

    const atual = this.toastsSubject.value;
    this.toastsSubject.next([toast, ...atual].slice(0, this.limiteVisivel));

    const timer = setTimeout(() => {
      this.remover(toast.id);
    }, toast.duracaoMs);
    this.temporizadores.set(toast.id, timer);

    return toast.id;
  }

  remover(id: number): void {
    this.limparTemporizador(id);
    const atual = this.toastsSubject.value;
    this.toastsSubject.next(atual.filter((toast) => toast.id !== id));
  }

  limpar(): void {
    for (const id of this.temporizadores.keys()) {
      this.limparTemporizador(id);
    }
    this.toastsSubject.next([]);
  }

  jaFoiExibidaPersistida(escopo: string, chave: string): boolean {
    if (!escopo || !chave) return false;
    return this.obterChavesPersistidas(escopo).includes(chave);
  }

  registrarExibicaoPersistida(escopo: string, chave: string): void {
    if (!escopo || !chave) return;

    const chaves = this.obterChavesPersistidas(escopo);
    if (chaves.includes(chave)) return;

    chaves.push(chave);
    this.salvarChavesPersistidas(escopo, chaves.slice(-this.limitePersistencia));
  }

  removerExibicaoPersistida(escopo: string, chave: string): void {
    if (!escopo || !chave) return;

    const chaves = this.obterChavesPersistidas(escopo).filter((item) => item !== chave);
    this.salvarChavesPersistidas(escopo, chaves);
  }

  private normalizarPayload(payload: ToastPayload): ToastPayload {
    const titulo = this.normalizarTexto(payload.titulo);
    const textoOriginal = this.normalizarTexto(payload.texto);
    const texto = this.normalizarMensagemTecnica(textoOriginal, titulo, payload.tipo);

    return {
      ...payload,
      titulo: titulo || this.obterTituloPadrao(payload.tipo),
      texto
    };
  }

  private limparTemporizador(id: number): void {
    const timer = this.temporizadores.get(id);
    if (!timer) return;
    clearTimeout(timer);
    this.temporizadores.delete(id);
  }

  private obterStorageKey(escopo: string): string {
    return `${this.storagePrefix}:${escopo}`;
  }

  private obterChavesPersistidas(escopo: string): string[] {
    try {
      const salvo = localStorage.getItem(this.obterStorageKey(escopo));
      if (!salvo) return [];

      const lista = JSON.parse(salvo);
      if (!Array.isArray(lista)) return [];

      return lista
        .map((item) => String(item ?? '').trim())
        .filter(Boolean);
    } catch {
      return [];
    }
  }

  private salvarChavesPersistidas(escopo: string, chaves: string[]): void {
    try {
      if (chaves.length === 0) {
        localStorage.removeItem(this.obterStorageKey(escopo));
        return;
      }

      localStorage.setItem(this.obterStorageKey(escopo), JSON.stringify(chaves));
    } catch {
      // Ignora falhas de storage para não bloquear a exibição dos toasts.
    }
  }

  private inferirTipo(titulo: string, texto: string): ToastTipo {
    const conteudo = `${titulo} ${texto}`.toLowerCase();

    if (
      conteudo.includes('reprov') ||
      conteudo.includes('erro') ||
      conteudo.includes('falha') ||
      conteudo.includes('negad')
    ) {
      return 'error';
    }

    if (
      conteudo.includes('aprov') ||
      conteudo.includes('sucesso') ||
      conteudo.includes('conclu') ||
      conteudo.includes('adicionado') ||
      conteudo.includes('confirmad')
    ) {
      return 'success';
    }

    if (
      conteudo.includes('aguard') ||
      conteudo.includes('pendente') ||
      conteudo.includes('analise') ||
      conteudo.includes('análise') ||
      conteudo.includes('encaminh') ||
      conteudo.includes('novo') ||
      conteudo.includes('verifica')
    ) {
      return 'warning';
    }

    return 'info';
  }

  private obterTituloPadrao(tipo?: ToastTipo): string {
    switch (tipo) {
      case 'success':
        return 'Sucesso';
      case 'warning':
        return 'Aviso';
      case 'error':
        return 'Erro';
      default:
        return 'Notificação';
    }
  }

  private normalizarTexto(valor: unknown): string {
    return String(valor ?? '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private normalizarMensagemTecnica(texto: string, titulo: string, tipo?: ToastTipo): string {
    if (!texto) return '';

    const conteudo = `${titulo} ${texto}`.toLowerCase();

    if (conteudo.includes('cannot coerce empty string') && conteudo.includes('etipousuario')) {
      return 'Selecione o tipo de vínculo e, se necessário, o perfil do usuário antes de concluir o cadastro.';
    }

    if (conteudo.includes('cannot coerce empty string') && conteudo.includes('evinculo')) {
      return 'Selecione o tipo de vínculo antes de concluir o cadastro.';
    }

    if (conteudo.includes('cannot coerce empty string') && conteudo.includes('erelacaoufacusuario')) {
      return 'Selecione se você possui vínculo institucional com a UFAC.';
    }

    if (conteudo.includes('cannot coerce empty string') && conteudo.includes('edeficiencia')) {
      return 'Selecione a opção sobre deficiência antes de continuar.';
    }

    if (conteudo.includes('cannot coerce empty string') && conteudo.includes('enacionalidade')) {
      return 'Selecione a nacionalidade antes de continuar.';
    }

    if (conteudo.includes('cannot coerce empty string') && conteudo.includes('enivel')) {
      return 'Selecione o nível acadêmico ou de titulação antes de continuar.';
    }

    if (conteudo.includes('json parse error') && conteudo.includes('cannot coerce empty string')) {
      return 'Preencha os campos obrigatórios antes de continuar.';
    }

    if (
      conteudo.includes('mesmo deste usuario') ||
      conteudo.includes('mesmo deste usuário') ||
      (conteudo.includes('coordenador') && conteudo.includes('membro'))
    ) {
      return 'O coordenador não pode ser adicionado como membro da equipe.';
    }

    if (
      (conteudo.includes('membro') || conteudo.includes('usuario') || conteudo.includes('usuário')) &&
      (conteudo.includes('ja adicionado') || conteudo.includes('já adicionado') || conteudo.includes('duplic'))
    ) {
      return 'Este usuário já foi adicionado à equipe.';
    }

    if (
      conteudo.includes('network error') ||
      conteudo.includes('failed to fetch') ||
      conteudo.includes('status 0')
    ) {
      return 'Não foi possível se comunicar com o servidor. Tente novamente.';
    }

    if (tipo === 'error' && conteudo.includes('json parse error')) {
      return 'Não foi possível processar a solicitação. Revise os campos informados e tente novamente.';
    }

    return texto;
  }

  private simplificarMensagem(titulo: string, texto: string, perfil?: ToastPerfil): ToastPayload {
    const t = `${titulo ?? ''}`.toLowerCase();
    const x = `${texto ?? ''}`.toLowerCase();
    const conteudo = `${t} ${x}`;

    switch (perfil) {
      case 'COLABORADOR':
        if (conteudo.includes('adicionado a um projeto') || conteudo.includes('agora participa do projeto')) {
          return { titulo: 'Você foi adicionado a um projeto', texto: '' };
        }
        if (conteudo.includes('projeto') && (conteudo.includes('atualiz') || conteudo.includes('alterad'))) {
          return { titulo: 'Projeto atualizado', texto: '' };
        }
        break;
      case 'COORDENADOR':
        if (conteudo.includes('aprovado pelo centro')) {
          return { titulo: 'Projeto aprovado pelo centro', texto: '' };
        }
        if (conteudo.includes('aprovado pela propeg') || conteudo.includes('aprovado pelo sistema')) {
          return { titulo: 'Projeto aprovado pela PROPEG', texto: '' };
        }
        if (
          conteudo.includes('enviado para o centro') ||
          conteudo.includes('encaminhado ao centro') ||
          conteudo.includes('avaliacao do centro') ||
          conteudo.includes('avaliação do centro')
        ) {
          return { titulo: 'Projeto enviado para o centro', texto: '' };
        }
        if (
          conteudo.includes('enviado para a propeg') ||
          conteudo.includes('encaminhado ao gestor') ||
          conteudo.includes('avaliacao do gestor') ||
          conteudo.includes('avaliação do gestor')
        ) {
          return { titulo: 'Projeto enviado para a PROPEG', texto: '' };
        }
        if (conteudo.includes('reprovado')) {
          return { titulo: 'Projeto reprovado', texto: 'Veja detalhes na tela de projetos.' };
        }
        if (conteudo.includes('lembrete') && conteudo.includes('relatorio')) {
          return { titulo: 'Lembrete de relatório', texto: '' };
        }
        break;
      case 'CENTRO_LOTACAO':
      case 'PROGRAMA_POS':
        if (
          conteudo.includes('novo projeto') ||
          conteudo.includes('analise do centro') ||
          conteudo.includes('análise do centro')
        ) {
          return { titulo: 'Novo projeto para análise', texto: '' };
        }
        if (conteudo.includes('pendente') || conteudo.includes('verifica')) {
          return { titulo: 'Pendência para verificação', texto: '' };
        }
        break;
      case 'GESTOR':
        if (conteudo.includes('cadastro') && (conteudo.includes('pendente') || conteudo.includes('validacao') || conteudo.includes('validação'))) {
          return { titulo: 'Novo cadastro pendente', texto: '' };
        }
        if (conteudo.includes('projeto') && conteudo.includes('aprovado pelo')) {
          return { titulo: 'Novo projeto para decisão', texto: '' };
        }
        if (conteudo.includes('projeto aprovado')) {
          return { titulo: 'Projeto aprovado', texto: '' };
        }
        if (conteudo.includes('reprovado')) {
          return { titulo: 'Projeto reprovado', texto: '' };
        }
        break;
      default:
        break;
    }

    if (conteudo.includes('aprovado pelo centro')) {
      return { titulo: 'Projeto aprovado pelo centro', texto: '' };
    }

    if (conteudo.includes('aprovado pela propeg') || conteudo.includes('aprovado pelo sistema')) {
      return { titulo: 'Projeto aprovado pela PROPEG', texto: '' };
    }

    if (conteudo.includes('reprovado')) {
      return { titulo: 'Projeto reprovado', texto: 'Veja detalhes na tela de projetos.' };
    }

    return { titulo: titulo || 'Notificação', texto: texto || '' };
  }

  private deveIgnorarMensagem(titulo: string, texto: string): boolean {
    const t = `${titulo ?? ''}`.toLowerCase();
    const x = `${texto ?? ''}`.toLowerCase();
    return t.includes('reprovado pelo sistema') && x.includes('feedback: null');
  }
}
