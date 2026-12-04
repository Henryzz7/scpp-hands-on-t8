import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../env/enviroment';
import { RequisicaoPaginada } from '../paginacao/requisicao-paginada';
import { RespostaRequisicao } from '../paginacao/resposta-requisicao';
import {
  ENacionalidade,
  ERelacaoUfacUsuario,
  EStatus,
  ETipoUsuario,
  EVinculo,
  Usuario
} from './usuario';

interface nacionalidade {
  cpf?: string;
  paisEmissor?: string;
  numeroPassaporte?: string;
  dataValidadePassaporte?: string;
}

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {
  private http = inject(HttpClient);
  private api_cadastro = `${environment.API_URL}/cadastro`;
  private api_url = `${environment.API_URL}/usuario`;

  salvar(objeto: Usuario): Observable<any> {
    console.log('usuario service payload: ', objeto);

    const url = `${this.api_cadastro}/enviar`;
    return this.http.post(url, objeto);
  }

  remover(id: number): Observable<void> {
    const url = `${this.api_url}/remover/${id}`;
    return this.http.delete<void>(url);
  }

  consultar(termoBusca?: string, paginacao?: RequisicaoPaginada): Observable<RespostaRequisicao<Usuario>> {
    const url = `${this.api_url}/consultar`;
    let params = new HttpParams();

    if (termoBusca) {
      params = params.set('termoBusca', termoBusca);
    }

    if (paginacao) {
      params = params.set('page', paginacao.page);
      params = params.set('size', paginacao.size);
      paginacao.sort.forEach((campo) => {
        params = params.append('sort', campo);
      });
    } else {
      params = params.set('unpaged', true);
    }

    return this.http.get<RespostaRequisicao<Usuario>>(url, { params });
  }

  consultarPorId(id: number): Observable<Usuario> {
    const url = `${this.api_url}/consultar/${id}`;
    return this.http.get<Usuario>(url);
  }

  consultarPorIdPublico(id: string): Observable<Usuario> {
    const url = `${this.api_url}/consultar/publico/${id}`;
    return this.http.get<Usuario>(url);
  }

  consultarPorCpf(cpf: string): Observable<Usuario> {
    const url = `${this.api_url}/consultar/cpf/${cpf}`;
    return this.http.get<Usuario>(url);
  }

  atualizar(objeto: Usuario): Observable<any> {
    const url = `${this.api_url}/atualizar`;
    return this.http.put(url, objeto);
  }

  consultarCpf(nacionalidade: string, id: number) {
    const url = `${this.api_url}/nacionalidade/consultar?nacionalidade=${nacionalidade}&id=${id}`;
    return this.http.get<nacionalidade>(url);
  }

  montarPayloadCadastro(form: any): Usuario {
    const cpfLimpo = form.cpf ? String(form.cpf).replace(/\D/g, '') : '';
    const payload: Partial<Usuario> = {
      nome: `${String(form.primeiroNome ?? '').trim()} ${String(form.sobrenome ?? '').trim()}`.trim(),
      email: String(form.email ?? '').trim(),
      senha: form.senha,
      dataNascimento: form.dataNascimento,
      status: EStatus.PENDENTE,
      descricaoDeficiencia: String(form.tipoDeficiencia ?? '').trim()
    };

    if (form.relacaoUfac) {
      payload.relacaoUfac = form.relacaoUfac;
    }

    if (form.comDeficiencia) {
      payload.deficiencia = form.comDeficiencia;
    }

    let tipoUsuario: ETipoUsuario | undefined;
    let nacionalidadeUsuario: ENacionalidade | undefined;

    if (form.relacaoUfac === ERelacaoUfacUsuario.INTERNO) {
      nacionalidadeUsuario = ENacionalidade.BRASILEIRO;

      if (cpfLimpo) {
        payload.brasileiro = { cpf: cpfLimpo };
      }

      if (form.tipoVinculo) {
        payload.vinculo = form.tipoVinculo;
      }

      if (form.tipoVinculo === EVinculo.DISCENTE) {
        tipoUsuario = ETipoUsuario.COLABORADOR;
      } else if (form.papelUsuario) {
        tipoUsuario = form.papelUsuario;
      }
    } else if (form.relacaoUfac === ERelacaoUfacUsuario.EXTERNO) {
      if (form.nacionalidade) {
        nacionalidadeUsuario = form.nacionalidade;
      }

      tipoUsuario = ETipoUsuario.COLABORADOR;

      if (form.nacionalidade === ENacionalidade.BRASILEIRO && cpfLimpo) {
        payload.brasileiro = { cpf: cpfLimpo };
      }

      if (form.nacionalidade === ENacionalidade.ESTRANGEIRO) {
        const paisEmissor = String(form.paisEmissor ?? '').trim();
        const numeroPassaporte = String(form.numeroPassaporte ?? '').trim();
        const dataValidadePassaporte = String(form.validadePassaporte ?? '').trim();

        if (paisEmissor && numeroPassaporte && dataValidadePassaporte) {
          payload.estrangeiro = {
            paisEmissor,
            numeroPassaporte,
            dataValidadePassaporte,
          };
        }
      }
    }

    if (nacionalidadeUsuario) {
      payload.nacionalidade = nacionalidadeUsuario;
    }

    if (tipoUsuario) {
      payload.tipo = tipoUsuario;
    }

    const precisaTitulacao =
      (form.relacaoUfac === ERelacaoUfacUsuario.INTERNO &&
        (form.tipoVinculo === EVinculo.DOCENTE || form.tipoVinculo === EVinculo.TECNICO_ADMINISTRATIVO)) ||
      (form.relacaoUfac === ERelacaoUfacUsuario.EXTERNO && form.situacaoAcademica === 'FORMADO');

    if (precisaTitulacao && form.nivelTitulacao && form.nomeCursoTitulacao) {
      payload.titulacaoMaxima = {
        nivelTitulo: form.nivelTitulacao,
        nomeCurso: String(form.nomeCursoTitulacao ?? '').trim(),
        descricaoTitulacaoMaxima: String(form.descricaoTitulacao ?? '').trim(),
      };
    }

    const precisaMatricula =
      (form.relacaoUfac === ERelacaoUfacUsuario.INTERNO && form.tipoVinculo === EVinculo.DISCENTE) ||
      (form.relacaoUfac === ERelacaoUfacUsuario.EXTERNO && form.situacaoAcademica === 'ESTUDANTE');

    if (precisaMatricula && form.nivelAcademico && form.nomeCurso) {
      payload.matricula = {
        nivelCurso: form.nivelAcademico,
        nomeCurso: String(form.nomeCurso ?? '').trim(),
        faculdade: String(form.faculdade ?? '').trim(),
      };
    }

    return payload as Usuario;
  }
}
