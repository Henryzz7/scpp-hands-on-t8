import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { Usuario } from '../../compartilhado/usuarios/usuario';
import { ResponsiveService } from '../../../utils/responsive.service';

@Component({
  selector: 'app-perfil-gestor',
  imports: [CommonModule, SidebarComponent, MenuMobileComponent],
  templateUrl: './perfil-gestor.component.html',
  styleUrl: './perfil-gestor.component.scss',
})
export class PerfilGestorComponent implements OnInit {
  private loginService = inject(LoginService);
  private usuarioService = inject(UsuarioService);
  private responsiveService = inject(ResponsiveService);

  copiado = false;
  usuario = this.loginService.usuarioAutenticado;
  usuarioDetalhado: Usuario | null = null;

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  ngOnInit(): void {
    const usuarioSessao = this.usuario();
    const usuarioId = usuarioSessao.id ?? 0;
    if (!usuarioId) return;

    this.usuarioService.consultarPorId(usuarioId).subscribe({
      next: (usuario) => {
        this.usuarioDetalhado = usuario;
      },
    });
  }

  logout(): void {
    this.loginService.logout();
  }

  async copiarIdPublico(): Promise<void> {
    const idPublico = this.usuario().idPublico;
    if (!idPublico) return;

    try {
      await navigator.clipboard.writeText(idPublico);
      this.copiado = true;
      setTimeout(() => (this.copiado = false), 1500);
    } catch {
      const tempInput = document.createElement('input');
      tempInput.value = idPublico;
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand('copy');
      document.body.removeChild(tempInput);
      this.copiado = true;
      setTimeout(() => (this.copiado = false), 1500);
    }
  }
}

