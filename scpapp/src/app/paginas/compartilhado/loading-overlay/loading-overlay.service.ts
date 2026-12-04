import { Injectable, computed, signal } from '@angular/core';
import { Observable, defer, finalize } from 'rxjs';

type LoadingEntry = {
  id: number;
  mensagem: string;
};

@Injectable({
  providedIn: 'root'
})
export class LoadingOverlayService {
  private readonly mensagemPadrao = 'Processando solicitação...';
  private readonly operacoes = signal<LoadingEntry[]>([]);
  private proximoId = 1;

  readonly ativo = computed(() => this.operacoes().length > 0);
  readonly mensagemAtual = computed(
    () => this.operacoes()[this.operacoes().length - 1]?.mensagem ?? this.mensagemPadrao
  );

  mostrar(mensagem = this.mensagemPadrao): number {
    const id = this.proximoId++;
    this.operacoes.update((operacoes) => [...operacoes, { id, mensagem }]);
    return id;
  }

  ocultar(id: number): void {
    this.operacoes.update((operacoes) => operacoes.filter((operacao) => operacao.id !== id));
  }

  acompanhar<T>(fonte$: Observable<T>, mensagem = this.mensagemPadrao): Observable<T> {
    return defer(() => {
      const id = this.mostrar(mensagem);
      return fonte$.pipe(finalize(() => this.ocultar(id)));
    });
  }

  async acompanharPromise<T>(
    promessa: Promise<T> | (() => Promise<T>),
    mensagem = this.mensagemPadrao
  ): Promise<T> {
    const id = this.mostrar(mensagem);

    try {
      const operacao = typeof promessa === 'function' ? promessa() : promessa;
      return await operacao;
    } finally {
      this.ocultar(id);
    }
  }
}

