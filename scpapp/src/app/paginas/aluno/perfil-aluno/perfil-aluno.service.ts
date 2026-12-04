import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../env/enviroment';
import { HttpClient } from '@angular/common/http';
import { LoginService } from '../../compartilhado/login/login.service';
import { Usuario } from '../../compartilhado/usuarios/usuario';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PerfilAlunoService {

  private http = inject(HttpClient);
  private loginServico = inject(LoginService);

  apiurl: string = `${environment.API_URL}/usuario`;
  
  constructor() { }

  consultarInfo(): Observable<Usuario> {
    
    const url = `${this.apiurl}/consultar/${this.loginServico.usuarioAutenticado()?.id}`
    return this.http.get<Usuario>(url);
  }
}
