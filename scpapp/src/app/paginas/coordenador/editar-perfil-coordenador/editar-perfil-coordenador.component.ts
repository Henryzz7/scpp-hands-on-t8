import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { ENivelTitulacaoMaxima, Usuario } from '../../compartilhado/usuarios/usuario';
import { ResponsiveService } from '../../../utils/responsive.service';

@Component({
  selector: 'app-editar-perfil-coordenador',
  standalone: true,
  imports: [CommonModule, SidebarComponent, MenuMobileComponent, ReactiveFormsModule],
  templateUrl: './editar-perfil-coordenador.component.html',
  styleUrl: './editar-perfil-coordenador.component.scss',
})
export class EditarPerfilCoordenadorComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private loginService = inject(LoginService);
  private usuarioService = inject(UsuarioService);
  private responsiveService = inject(ResponsiveService);
  private usuarioOriginal?: Usuario;
  erroCarregamento = '';
  isSalvando = false;
  centros: Usuario[] = [];

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  perfilForm = this.fb.group({
    nome: ['', Validators.required],
    sobrenome: [''],
    email: ['', [Validators.required, Validators.email]],
    telefone: [''],
    titulacaoMaxima: [''],
    centroLotacao: [''],
    regimeTrabalho: [''],
  });

  ngOnInit(): void {
    this.buscarCentrosLotacao();

    const usuarioSessao = this.loginService.usuarioAutenticado();
    const usuarioId = usuarioSessao.id ?? 0;
    if (!usuarioId) return;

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
          titulacaoMaxima: usuario.titulacaoMaxima?.nivelTitulo ?? '',
          centroLotacao: usuario.centroLotacao ?? '',
        });
      },
      error: () => {
        this.erroCarregamento = 'Não foi possível carregar os dados do perfil.';
      }
    });
  }

  cancelar(): void {
    this.router.navigate(['/painel/coordenador/perfil']);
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

    const nivel = this.perfilForm.value.titulacaoMaxima as ENivelTitulacaoMaxima | '';
    let titulacao = this.usuarioOriginal.titulacaoMaxima ?? null;
    if (nivel) {
      titulacao = {
        ...titulacao,
        nivelTitulo: nivel,
      } as any;
    }

    const centroLotacao = (this.perfilForm.value.centroLotacao ?? '').trim();

    const payload: Partial<Usuario> = {
      id: this.usuarioOriginal.id,
      nome: nomeCompleto || this.usuarioOriginal.nome,
      email: email || this.usuarioOriginal.email,
      tipo: this.usuarioOriginal.tipo,
      status: this.usuarioOriginal.status,
      dataNascimento: this.usuarioOriginal.dataNascimento,
      nacionalidade: this.usuarioOriginal.nacionalidade,
      vinculo: this.usuarioOriginal.vinculo,
      relacaoUfac: this.usuarioOriginal.relacaoUfac,
      brasileiro: this.usuarioOriginal.brasileiro,
      estrangeiro: this.usuarioOriginal.estrangeiro,
      matricula: this.usuarioOriginal.matricula,
      titulacaoMaxima: titulacao ?? undefined,
      centroLotacao: centroLotacao || this.usuarioOriginal.centroLotacao,
    };

    this.isSalvando = true;
    this.usuarioService.atualizar(payload as Usuario).subscribe({
      next: () => {
        const usuarioSessao = this.loginService.usuarioAutenticado();
        const atualizado = {
          ...usuarioSessao,
          nome: payload.nome ?? usuarioSessao.nome,
          email: payload.email ?? usuarioSessao.email,
        };
        sessionStorage.setItem('usuario', JSON.stringify(atualizado));
        this.loginService.usuarioAutenticado.set(atualizado as Usuario);
        this.router.navigate(['/painel/coordenador/perfil']);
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
      next: (response: any) => {
        const lista = Array.isArray(response) ? response : response?.content ?? [];
        this.centros = lista.filter((u: any) => u.tipo === 'CENTRO_LOTACAO');
      },
      error: () => {
        this.centros = [];
      },
    });
  }
}
