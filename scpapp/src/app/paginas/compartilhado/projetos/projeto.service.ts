import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  EFinanciamento,
  EFuncaoMembro,
  EStatusProjeto,
  ETipoProjeto,
  Membro,
  Ods,
  Projeto,
} from './projetos';
import { environment } from '../../../../env/enviroment';

@Injectable({
  providedIn: 'root'
})
export class ProjetoService {

  private http = inject(HttpClient);
  private api_url = `${environment.API_URL}/projetos`;

  salvar(payload: Projeto,
    arquivoComite?: File | null,
    arquivoAgenciaFomento?: File | null,
    anexosExtras?: FileList | null
  ): Observable<any> {
    // Ajuste a URL conforme sua API (create/insert/etc)
    const url = `${this.api_url}/criar`;
    const fd = new FormData();

    fd.append('projeto', new Blob([JSON.stringify(payload)],  { type: 'application/json' }));

    if (arquivoComite) {
      fd.append('arquivoComite', arquivoComite, arquivoComite.name);
    }

    if (arquivoAgenciaFomento) {
      fd.append('arquivoAgenciaFomento', arquivoAgenciaFomento, arquivoAgenciaFomento.name);
    }

    if (anexosExtras) {
      for (const f of Array.from(anexosExtras)) {
        fd.append('anexosExtras', f, f.name);
      }
    }

    return this.http.post(url, fd);
  }

 salvarRascunho(
  payload: Partial<Projeto>,
  arquivoComite?: File | null,
  arquivoAgenciaFomento?: File | null,  anexosExtras?: FileList | null
): Observable<any> {
  const url = `${this.api_url}/rascunho`;
  const fd = new FormData();

  fd.append(
    'projeto',
    new Blob([JSON.stringify(payload)], { type: 'application/json' })
  );

  if (arquivoComite) {
    fd.append('arquivoComite', arquivoComite, arquivoComite.name);
  }

  if (arquivoAgenciaFomento) {
    fd.append('arquivoAgenciaFomento', arquivoAgenciaFomento, arquivoAgenciaFomento.name);
  }

  if (anexosExtras) {
    for (const f of Array.from(anexosExtras)) {
      fd.append('anexosExtras', f, f.name);
    }
  }

  return this.http.post(url, fd);
}

  consultarRascunhos(usuarioId: number) {
    return this.http.get<any[]>(`${this.api_url}/rascunhos/usuario/${usuarioId}`);
  }

  atualizar(
    payload: Projeto,
    arquivoComite?: File | null,
    arquivoAgenciaFomento?: File | null,
    anexosExtras?: FileList | null
  ): Observable<number> {
    const url = `${this.api_url}/atualizar`;
    const fd = new FormData();

    fd.append('projeto', new Blob([JSON.stringify(payload)], { type: 'application/json' }));

    if (arquivoComite) {
      fd.append('arquivoComite', arquivoComite, arquivoComite.name);
    }

    if (arquivoAgenciaFomento) {
      fd.append('arquivoAgenciaFomento', arquivoAgenciaFomento, arquivoAgenciaFomento.name);
    }

    if (anexosExtras) {
      for (const f of Array.from(anexosExtras)) {
        fd.append('anexosExtras', f, f.name);
      }
    }

    return this.http.put<number>(url, fd);
  }

  remover(id: number): Observable<void> {
    const url = `${this.api_url}/${id}`;
    return this.http.delete<void>(url);
  }

  consultar(termoBusca?: string): Observable<Projeto[]> {
    const url = `${this.api_url}/consultar`;
    const params = termoBusca ? new HttpParams().set('termoBusca', termoBusca) : undefined;
    return this.http.get<Projeto[]>(url, { params });
  }

  consultarPorId(id: number): Observable<Projeto> {
    const url = `${this.api_url}/${id}`;
    return this.http.get<Projeto>(url);
  }

  avaliar(id: number, status: EStatusProjeto, feedback?: string): Observable<void> {
    const url = `${this.api_url}/${id}/avaliar`;
    let params = new HttpParams().set('status', status);

    if (feedback) {
      params = params.set('feedback', feedback);
    }

    return this.http.patch<void>(url, null, { params });
  }

  anexarAtaCentro(id: number, arquivo: File): Observable<void> {
    const url = `${this.api_url}/${id}/ata-centro`;
    const fd = new FormData();
    fd.append('arquivo', arquivo, arquivo.name);
    return this.http.post<void>(url, fd);
  }

  /**
   * Converte valores do formulario para o contrato esperado pelo back-end.
   */
  montarPayloadCadastro(formValues: any, odsSelecionados: number[], coordenadorId: number): Projeto {
    const tipoProjetoEnum = formValues.tipoProjeto === 'pos_graduacao'
      ? ETipoProjeto.POS_GRADUACAO
      : ETipoProjeto.INSTITUCIONAL;

    const financiamentoEnum = formValues.possuiFinanciamento === 'sim'
      ? EFinanciamento.COM_FINANCIAMENTO
      : EFinanciamento.SEM_FINANCIAMENTO;

    const palavrasChave = String(formValues.palavrasChave ?? '')
      .split(',')
      .map((valor: string) => valor.trim())
      .filter((valor: string) => !!valor);

    const odsList: Ods[] = odsSelecionados.map((id) => ({ id }));

    const membrosList: Membro[] = Array.isArray(formValues.membros)
      ? formValues.membros
        .filter((membro: any) => Number(membro?.usuarioId) > 0)
        .map((membro: any) => ({
          usuarioId: Number(membro.usuarioId),
          perfil: (membro.perfil ?? 'VOLUNTARIO') as EFuncaoMembro,
          cargaHoraria: Number(membro.cargaHorariaSemanal ?? membro.cargaHoraria ?? 0),
          valorBolsa: Number(membro.valorBolsa ?? 0),
        }))
      : [];

    const payload: Projeto = {
      titulo: String(formValues.titulo ?? '').trim(),
      dataInicio: formValues.dataInicio,
      dataFim: formValues.dataFim,
      centroLotacao: formValues.centroLotacao,
      programaPos: formValues.programaPos,
      coordenadorId,
      tipo: tipoProjetoEnum,
      tipoFinanciamento: financiamentoEnum,
      ods: odsList,
      membros: membrosList,
      dadosComFinanciamento: financiamentoEnum === EFinanciamento.COM_FINANCIAMENTO
        ? {
          agenciaFinanciadora: formValues.agenciaFomento,
          valorFinanciamento: formValues.valorFomento ? Number(formValues.valorFomento) : undefined,
          resumo: formValues.resumo,
          palavrasChave,
        }
        : null,
      dadosSemFinanciamento: financiamentoEnum === EFinanciamento.SEM_FINANCIAMENTO
        ? {
          resumo: formValues.resumo,
          introducao: formValues.introducao,
          objetivos: formValues.objetivos,
          metodologia: formValues.metodologia,
          parcerias: formValues.parcerias,
          resultados: formValues.resultados,
          referencias: formValues.referencias,
          palavrasChave,
        }
        : null,
      incluiPcd: formValues.incluiPcd || false
    };

    return payload;
  }
}
