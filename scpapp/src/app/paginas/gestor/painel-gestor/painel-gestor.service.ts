import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../env/enviroment';
import { Usuario } from '../../compartilhado/usuarios/usuario';
import { Observable, throwError } from 'rxjs';
import { RequisicaoPaginada } from '../../compartilhado/paginacao/requisicao-paginada';
import { RespostaRequisicao } from '../../compartilhado/paginacao/resposta-requisicao';

@Injectable({
  providedIn: 'root'
})
export class PainelGestorService {

  private http = inject(HttpClient);

  apiCadastroUsuarios: string = `${environment.API_URL}/cadastro`;

  consultarPendentes(paginacao?: RequisicaoPaginada): Observable<RespostaRequisicao<Usuario>> {
    const url = `${this.apiCadastroUsuarios}/pendentes`;
    let parametros = new HttpParams();

    if (paginacao) {
      parametros = parametros.set('page', paginacao.page);
      parametros = parametros.set('size', paginacao.size);
      paginacao.sort.forEach(campo => {
        parametros = parametros.append('sort', campo);
      });
    }
    
    return this.http.get<RespostaRequisicao<Usuario>>(url, { params: parametros });
  }

  aprovarUsuario(usuario: Usuario): Observable<void> {
    if (!usuario.id) {
      return throwError(() => new Error('Usuário sem id para aprovação.'));
    }
    const url = `${this.apiCadastroUsuarios}/aprovar/${usuario.id}`;
    return this.http.put<void>(url, null);
  }

  reprovarUsuario(usuario: Usuario, motivo?: string | null): Observable<void> {
    if (!usuario.id) {
      return throwError(() => new Error('Usuário sem id para reprovação.'));
    }
    const url = `${this.apiCadastroUsuarios}/reprovar/${usuario.id}`;
    const payload = motivo && motivo.trim() ? { motivo: motivo.trim() } : null;
    return this.http.put<void>(url, payload);
  }
}
