import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ResponsiveService } from '../../../utils/responsive.service';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { ConfirmacaoService } from '../../compartilhado/modal-confirmacao/confirmacao.service';
import { FeedbackVisualService } from '../../compartilhado/notificacoes/feedback-visual.service';
import { EStatus, ETipoUsuario, Usuario } from '../../compartilhado/usuarios/usuario';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { obterDescricaoTipoUsuario } from '../../compartilhado/usuarios/tipo-usuario.utils';

@Component({
  selector: 'app-gestor-gerir-usuarios',
  imports: [SidebarComponent, MenuMobileComponent, RouterLink],
  templateUrl: './gestor-gerir-usuarios.component.html',
  styleUrl: './gestor-gerir-usuarios.component.scss'
})
export class GestorGerirUsuariosComponent {

  private usuarioService = inject(UsuarioService);
  private confirmacao = inject(ConfirmacaoService);
  private feedback = inject(FeedbackVisualService);

  public usuarios: Usuario[] = []; // Variável para armazenar os dados

  private termoBusca = '';


  constructor(private responsiveService: ResponsiveService) {
    this.consultarUsuarios();
  }

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  consultarUsuarios(): void {
    this.usuarioService.consultar(this.termoBusca).subscribe({
      next: (resposta) => {

        this.usuarios = (resposta.content ?? []).filter(
          (item) => item.tipo != ETipoUsuario.GESTOR
        );
      }
    });
  }

  pesquisar(termo: string): void {
    this.termoBusca = termo.trim();
    this.consultarUsuarios();
  }

  async removerUsuario(usuario: Usuario): Promise<void> {
    if (usuario.tipo === ETipoUsuario.CENTRO_LOTACAO) {
      this.feedback.aviso('Não é permitido remover um usuário do tipo Centro.');
      return;
    }

    if (!usuario.id) {
      this.feedback.aviso('Usuário sem identificador para remoção.');
      return;
    }

    const confirmado = await this.confirmacao.confirmar('Confirma a remoção do usuário?');
    if (confirmado) {
      this.usuarioService.remover(usuario.id).subscribe({
        complete: () => this.consultarUsuarios()
      });
    }
  }

  acaoSemEndpoint(): void {
    this.feedback.info('Funcionalidade aguardando endpoint da API.');
  }

  getTipoDescricao(tipo: ETipoUsuario): string {
    return obterDescricaoTipoUsuario(tipo);
  }

  getStatusDescricao(status: EStatus): string {
    return status;
  }

  podeRemover(usuario: Usuario): boolean {
    return usuario.tipo !== ETipoUsuario.CENTRO_LOTACAO;
  }
}

