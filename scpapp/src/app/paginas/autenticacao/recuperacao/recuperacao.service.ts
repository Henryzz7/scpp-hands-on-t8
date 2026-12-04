import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../env/enviroment';

@Injectable({
  providedIn: 'root'
})
export class RecuperacaoService {

  private http = inject(HttpClient);
  private api_url: string = `${environment.API_URL}/recuperacao`;

  enviarToken(email: string): Observable<any> {
    const url = `${this.api_url}/redefinirSenha`;
    const params = new HttpParams().set('email', email);

    return this.http.get<void>(url, { params });
  }

  salvarNovaSenha(token: string, senhaNova: string): Observable<any> {
    const url = `${this.api_url}/redefinirSenha/salvarSenha`;
    const body = { senhaNova, token };

    return this.http.post(url, body);
  }

  validarToken(token: string): Observable<void> {
    const url = `${this.api_url}/redefinirSenha/validarToken`;
    const params = new HttpParams().set('token', token);

    return this.http.get<void>(url, { params });
  }
}
