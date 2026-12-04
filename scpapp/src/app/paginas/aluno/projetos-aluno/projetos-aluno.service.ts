import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Projeto } from '../../compartilhado/projetos/projetos';
import { RequisicaoPaginada } from '../../compartilhado/paginacao/requisicao-paginada';
import { RespostaRequisicao } from '../../compartilhado/paginacao/resposta-requisicao';
import { Observable } from 'rxjs';
import { environment } from '../../../../env/enviroment';
import { LoginService } from '../../compartilhado/login/login.service';


@Injectable({
  providedIn: 'root'
})
export class ProjetosAlunoService {
  private http = inject(HttpClient);
  private loginService = inject(LoginService);
  apiProjeto: string = `${environment.API_URL}/projetos`

  constructor() { }

  consultarProjetos(paginacao?: RequisicaoPaginada): Observable<RespostaRequisicao<Projeto>> {
  
      const usuario = this.loginService.usuarioAutenticado()?.id;
      const url = `${this.apiProjeto}/usuario/${usuario}`;
      let parametros = new HttpParams();
  
      if (paginacao) {
        parametros = parametros.set('page', paginacao.page);
        parametros = parametros.set('size', paginacao.size);
        paginacao.sort.forEach(campo => {
          parametros = parametros.append('sort', campo);
        });
      }
      
      return this.http.get<RespostaRequisicao<Projeto>>(url, { params: parametros });
    }
}
