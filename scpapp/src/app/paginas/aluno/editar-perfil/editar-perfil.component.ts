import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { ResponsiveService } from '../../../utils/responsive.service';
import { LoginService } from '../../compartilhado/login/login.service';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { ENivelCursoMatricula, ENivelTitulacaoMaxima, Usuario } from '../../compartilhado/usuarios/usuario';
import {CURSOS_GRADUACAO, CURSOS_POS_GRADUACAO} from '../../../utils/cursos'

@Component({
  selector: 'app-editar-perfil',
  imports: [CommonModule, SidebarComponent, MenuMobileComponent, ReactiveFormsModule],
  templateUrl: './editar-perfil.component.html',
  styleUrl: './editar-perfil.component.scss'
})
export class EditarPerfilComponent implements OnInit {

  private fb = inject(FormBuilder);
  private router = inject(Router);
  private loginService = inject(LoginService);
  private usuarioService = inject(UsuarioService);
  private responsiveService = inject(ResponsiveService);

  private usuarioOriginal?: Usuario;
  centros: Usuario[] = [];
  erroCarregamento = '';
  isSalvando = false;

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  get isDiscente(): boolean {
    return this.usuarioOriginal?.vinculo === 'DISCENTE' || Boolean(this.usuarioOriginal?.matricula);
  }

  perfilForm = this.fb.group({
    nome: ['', Validators.required],
    sobrenome: [''],
    email: ['', [Validators.required, Validators.email]],
    nivelCurso: [''],
    nomeCurso: [''],
    faculdade: [''],
    titulacaoMaxima: [''],
    nomeCursoTitulacao: [''],
    centroLotacao: [''],
    relacaoUfac: ['']
  });

  ngOnInit(): void {
    this.buscarCentrosLotacao();

    const usuarioSessao = this.loginService.usuarioAutenticado();
    const usuarioId = usuarioSessao.id ?? 0;
    if (!usuarioId) {
      this.erroCarregamento = 'Usuário não identificado para edição.';
      return;
    }

    this.usuarioService.consultarPorId(usuarioId).subscribe({
      next: (usuario) => {
        this.usuarioOriginal = usuario;

        const nomeCompleto = (usuario.nome ?? '').trim();
        const partes = nomeCompleto ? nomeCompleto.split(/\s+/) : [];
        const nome = partes[0] ?? '';
        const sobrenome = partes.slice(1).join(' ');

        this.perfilForm.patchValue({
          nome,
          sobrenome,
          email: usuario.email ?? '',
          nivelCurso: usuario.matricula?.nivelCurso ?? '',
          nomeCurso: usuario.matricula?.nomeCurso ?? '',
          faculdade: usuario.matricula?.faculdade ?? '',
          titulacaoMaxima: usuario.titulacaoMaxima?.nivelTitulo ?? '',
          nomeCursoTitulacao: usuario.titulacaoMaxima?.nomeCurso ?? '',
          centroLotacao: usuario.centroLotacao ?? '',
        });
      },
      error: () => {
        this.erroCarregamento = 'Não foi possível carregar os dados do perfil.';
      }
    });
  }

  cancelar(): void {
    this.router.navigate(['/painel/colaborador/perfil']);
  }

  salvar(): void {
    if (this.perfilForm.invalid) {
      this.perfilForm.markAllAsTouched();
      return;
    }

    if (!this.usuarioOriginal?.id) {
      this.erroCarregamento = 'Usuário não identificado para atualização.';
      return;
    }

    const nome = (this.perfilForm.value.nome ?? '').trim();
    const sobrenome = (this.perfilForm.value.sobrenome ?? '').trim();
    const nomeCompleto = `${nome} ${sobrenome}`.trim();
    const email = (this.perfilForm.value.email ?? '').trim();

    const payload: Usuario = {
      ...this.usuarioOriginal,
      nome: nomeCompleto || this.usuarioOriginal.nome,
      email: email || this.usuarioOriginal.email,
    };

    if (this.isDiscente) {
      const nivelCurso = this.perfilForm.value.nivelCurso as ENivelCursoMatricula | '';
      const nomeCurso = (this.perfilForm.value.nomeCurso ?? '').trim();
      const faculdade = (this.perfilForm.value.faculdade ?? '').trim();

      if (payload.matricula) {
        payload.matricula = {
          ...payload.matricula,
          nivelCurso: (nivelCurso || payload.matricula.nivelCurso) as ENivelCursoMatricula,
          nomeCurso: nomeCurso || payload.matricula.nomeCurso,
          faculdade: faculdade || payload.matricula.faculdade,
        };
      } else if (nivelCurso || nomeCurso || faculdade) {
        payload.matricula = {
          nivelCurso: nivelCurso as ENivelCursoMatricula,
          nomeCurso,
          faculdade,
        };
      }
    } else {
      const nivelTitulo = this.perfilForm.value.titulacaoMaxima as ENivelTitulacaoMaxima | '';
      const nomeCursoTitulacao = (this.perfilForm.value.nomeCursoTitulacao ?? '').trim();
      const centroLotacao = (this.perfilForm.value.centroLotacao ?? '').trim();

      if (payload.titulacaoMaxima) {
        payload.titulacaoMaxima = {
          ...payload.titulacaoMaxima,
          nivelTitulo: (nivelTitulo || payload.titulacaoMaxima.nivelTitulo) as ENivelTitulacaoMaxima,
          nomeCurso: nomeCursoTitulacao || payload.titulacaoMaxima.nomeCurso,
        };
      } else if (nivelTitulo || nomeCursoTitulacao) {
        payload.titulacaoMaxima = {
          nivelTitulo: nivelTitulo as ENivelTitulacaoMaxima,
          nomeCurso: nomeCursoTitulacao,
        };
      }

      if (centroLotacao) {
        payload.centroLotacao = centroLotacao;
      }
    }

    this.isSalvando = true;
    this.usuarioService.atualizar(payload).subscribe({
      next: () => {
        const usuarioSessao = this.loginService.usuarioAutenticado();
        const atualizado = {
          ...usuarioSessao,
          nome: payload.nome ?? usuarioSessao.nome,
          email: payload.email ?? usuarioSessao.email,
        };
        sessionStorage.setItem('usuario', JSON.stringify(atualizado));
        this.loginService.usuarioAutenticado.set(atualizado as Usuario);
        this.router.navigate(['/painel/colaborador/perfil']);
      },
      error: () => {
        this.isSalvando = false;
        this.erroCarregamento = 'Não foi possível salvar as alterações.';
      },
      complete: () => {
        this.isSalvando = false;
      }
    });
  }

  private buscarCentrosLotacao(): void {
    this.usuarioService.consultar().subscribe({
      next: (resposta) => {
        const lista = resposta?.content ?? [];
        this.centros = lista.filter((u) => u.tipo === 'CENTRO_LOTACAO');
      },
      error: () => {
        this.centros = [];
      },
    });
  }
}
