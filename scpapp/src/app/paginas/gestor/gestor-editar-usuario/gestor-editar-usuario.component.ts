import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { ENacionalidade, EStatus, ETipoUsuario, Usuario } from '../../compartilhado/usuarios/usuario';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { ResponsiveService } from '../../../utils/responsive.service';

@Component({
  selector: 'app-gestor-editar-usuario',
  imports: [CommonModule, SidebarComponent, MenuMobileComponent, ReactiveFormsModule],
  templateUrl: './gestor-editar-usuario.component.html',
  styleUrl: './gestor-editar-usuario.component.scss',
})
export class GestorEditarUsuarioComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private usuarioService = inject(UsuarioService);
  private responsiveService = inject(ResponsiveService);

  usuarioOriginal?: Usuario;
  erroCarregamento = '';
  isSalvando = false;

  perfisDisponiveis = [
    { value: ETipoUsuario.COLABORADOR, label: 'Colaborador' },
    { value: ETipoUsuario.COORDENADOR, label: 'Coordenador' },
    { value: ETipoUsuario.CENTRO_LOTACAO, label: 'Centro' },
  ];

  statusDisponiveis = [
    { value: EStatus.ATIVO, label: 'Ativo' },
    { value: EStatus.INATIVO, label: 'Inativo' },
    { value: EStatus.PENDENTE, label: 'Pendente' },
  ];

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  usuarioForm = this.fb.group({
    primeiroNome: ['', Validators.required],
    sobrenome: [''],
    email: ['', [Validators.required, Validators.email]],
    cpf: [''],
    tipo: [ETipoUsuario.COLABORADOR as ETipoUsuario, Validators.required],
    status: [EStatus.ATIVO as EStatus, Validators.required],
  });

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const idParam = params.get('id');
      const id = Number(idParam);

      if (!idParam || Number.isNaN(id) || id <= 0) {
        this.erroCarregamento = 'Usuário inválido para edição.';
        this.usuarioOriginal = undefined;
        return;
      }

      this.carregarUsuario(id);
    });
  }

  get podeEditarCpf(): boolean {
    const usuario = this.usuarioOriginal;
    if (!usuario) return false;
    return usuario.nacionalidade === ENacionalidade.BRASILEIRO;
  }

  cancelar(): void {
    const id = this.usuarioOriginal?.id ?? 0;
    if (id) {
      this.router.navigate(['/painel/gestor/usuarios/detalhes', id]);
      return;
    }
    this.router.navigate(['/painel/gestor/usuarios']);
  }

  salvar(): void {
    if (this.usuarioForm.invalid) {
      this.usuarioForm.markAllAsTouched();
      return;
    }

    if (!this.usuarioOriginal?.id) {
      this.erroCarregamento = 'Usuário não identificado para atualização.';
      return;
    }

    const raw = this.usuarioForm.getRawValue();
    const primeiroNome = (raw.primeiroNome ?? '').trim();
    const sobrenome = (raw.sobrenome ?? '').trim();
    const nomeCompleto = `${primeiroNome} ${sobrenome}`.trim();
    const email = String(raw.email ?? '').trim();

    const tipo = raw.tipo as ETipoUsuario;
    const status = raw.status as EStatus;

    const cpfLimpo = String(raw.cpf ?? '').replace(/\\D/g, '');
    const brasileiroAtualizado = this.podeEditarCpf && cpfLimpo
      ? { ...(this.usuarioOriginal.brasileiro ?? { cpf: cpfLimpo }), cpf: cpfLimpo }
      : this.usuarioOriginal.brasileiro;

    const payload: Usuario = {
      ...this.usuarioOriginal,
      nome: nomeCompleto || this.usuarioOriginal.nome,
      email: email || this.usuarioOriginal.email,
      tipo: tipo ?? this.usuarioOriginal.tipo,
      status: status ?? this.usuarioOriginal.status,
      brasileiro: brasileiroAtualizado,
    };

    this.isSalvando = true;
    this.usuarioService.atualizar(payload).subscribe({
      next: () => {
        this.router.navigate(['/painel/gestor/usuarios/detalhes', this.usuarioOriginal?.id]);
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

  private carregarUsuario(id: number): void {
    this.erroCarregamento = '';

    this.usuarioService.consultarPorId(id).subscribe({
      next: (usuario) => {
        this.usuarioOriginal = usuario;

        const nomeCompleto = (usuario.nome ?? '').trim();
        const partes = nomeCompleto ? nomeCompleto.split(/\\s+/) : [];
        const primeiroNome = partes[0] ?? '';
        const sobrenome = partes.slice(1).join(' ');

        this.usuarioForm.patchValue({
          primeiroNome,
          sobrenome,
          email: usuario.email ?? '',
          cpf: usuario.brasileiro?.cpf ?? usuario.cpf ?? '',
          tipo: usuario.tipo,
          status: usuario.status,
        });

        // Centro pode ser editado, mas não faz sentido trocar o perfil dele aqui.
        if (usuario.tipo === ETipoUsuario.CENTRO_LOTACAO) {
          this.usuarioForm.get('tipo')?.disable();
        } else {
          this.usuarioForm.get('tipo')?.enable();
        }

        if (!this.podeEditarCpf) {
          this.usuarioForm.get('cpf')?.disable();
        } else {
          this.usuarioForm.get('cpf')?.enable();
        }
      },
      error: () => {
        this.usuarioOriginal = undefined;
        this.erroCarregamento = 'Não foi possível carregar os dados do usuário.';
      }
    });
  }
}

