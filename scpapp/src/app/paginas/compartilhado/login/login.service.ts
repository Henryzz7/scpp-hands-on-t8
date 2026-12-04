// import { HttpClient } from '@angular/common/http';
// import { inject, Injectable } from '@angular/core';
// import { environment } from '../../../../env/enviroment';
// import { Login } from '../usuarios/usuario';

// @Injectable({
//   providedIn: 'root'
// })
// export class LoginService {
//   //
//   private http = inject(HttpClient);
//   api_url = `${environment.API_URL}/login`


//   login(objeto: Login) {
//     let url = `${this.api_url}/autenticar`;
//     //
//     let payload = {
//       "email": `${objeto.email}`,
//       "senha": `${objeto.senha}`
//     }
//     //
//     return this.http.post(url, payload);
//   }

//   montarPayloadLogin(form: any): Login {
//     return {
//       email: form.email,
//       senha: form.senha
//     }
//   }
// }

import { HttpClient, HttpRequest } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

import { environment } from '../../../../env/enviroment';
import { Login, Usuario } from '../usuarios/usuario';
import { obterBasePainelPorTipo } from '../usuarios/tipo-usuario.utils';


@Injectable({
    providedIn: 'root'
})
export class LoginService {

    private http = inject(HttpClient);
    private roteador = inject(Router);
    private isRequisicaoRecente = false;
    usuarioAutenticado = signal<Usuario>(<Usuario>{});

    private decodificarBase64Url(valor: string): Uint8Array {
        const base64 = String(valor ?? '')
            .replace(/-/g, '+')
            .replace(/_/g, '/');

        const padding = base64.length % 4;
        const base64ComPadding = padding ? base64 + '='.repeat(4 - padding) : base64;

        const binario = atob(base64ComPadding);
        const bytes = new Uint8Array(binario.length);
        for (let i = 0; i < binario.length; i++) {
            bytes[i] = binario.charCodeAt(i);
        }
        return bytes;
    }

    private lerConteudoToken(token: string): any | null {
        const partes = String(token ?? '').split('.');
        if (partes.length < 2) {
            return null;
        }

        try {
            const bytes = this.decodificarBase64Url(partes[1]);
            const json = new TextDecoder('utf-8').decode(bytes);
            return JSON.parse(json);
        } catch {
            return null;
        }
    }

    private textoPareceCorrompido(valor: unknown): boolean {
        if (typeof valor !== 'string') return false;
        return valor.includes('\u00C3') || valor.includes('\u00C2') || valor.includes('\uFFFD');
    }

    constructor() {
        const dadosUsuario = sessionStorage.getItem('usuario') || '{}';
        const usuario = JSON.parse(dadosUsuario);
        const token = sessionStorage.getItem('token');

        if (token) {
            const conteudo = this.lerConteudoToken(token);
            if (conteudo) {
                if (!usuario.id) usuario.id = conteudo.id;
                if (!usuario.idPublico) usuario.idPublico = conteudo.sub;
                if (!usuario.email || this.textoPareceCorrompido(usuario.email)) usuario.email = conteudo.email ?? conteudo.sub;
                if (!usuario.nome || this.textoPareceCorrompido(usuario.nome)) usuario.nome = conteudo.nome;
                if (!usuario.tipo) usuario.tipo = conteudo.tipo;
                sessionStorage.setItem('usuario', JSON.stringify(usuario));
            }
        }
        this.usuarioAutenticado.set(usuario);
    }

    private iniciarSessaoUsuario(token: string): void {
        const conteudo = this.lerConteudoToken(token);
        if (!conteudo) {
            return;
        }

        const usuario = <Usuario>{};
        // Token carrega o identificador no subject (CPF ou e-mail) e demais claims quando presentes
        usuario.id = conteudo.id
        usuario.idPublico = conteudo.sub;
        usuario.email = conteudo.email ?? conteudo.sub;
        usuario.nome = conteudo.nome;
        usuario.tipo = conteudo.tipo;

        sessionStorage.setItem('token', token);
        sessionStorage.setItem('usuario', JSON.stringify(usuario));

        this.usuarioAutenticado.set(usuario);
    }

    login(login: Login) {
        const url = `${environment.API_URL}/login/autenticar`;

        const credenciais = {
            login: login.cpf?.trim() || login.email?.trim() || '',
            senha: login.senha
        };

        return this.http.post(url, credenciais, { responseType: 'text' });
    }

    processarLogin(token: string): void {
        this.iniciarSessaoUsuario(token);
        this.roteador.navigate([obterBasePainelPorTipo(this.usuarioAutenticado().tipo)]);
    }

    logout(): void {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('usuario');
        this.usuarioAutenticado.set(<Usuario>{});
        this.roteador.navigate(['/login']);
    }

    isUsuarioAutenticado(): boolean {
        const token = sessionStorage.getItem('token');
        if (token == null) {
            return false;
        }
        return true;
    }

    alterarCabecalho(req: HttpRequest<any>): HttpRequest<any> {
        const token = sessionStorage.getItem('token');
        if (token) {
            this.isRequisicaoRecente = true; // ?
            return req.clone({
                setHeaders: {
                    'Authorization': `Bearer ${token}`
                }
            });
        }
        return req;
    }

    //

    montarPayloadLogin(form: any): Login {
        return {
            login: form.email,
            senha: form.senha
        }
    }
}

