import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { Usuario } from '../../compartilhado/usuarios/usuario';
import { ResponsiveService } from '../../../utils/responsive.service';

@Component({
  selector: 'app-perfil-coordenador',
  standalone: true,
  imports: [CommonModule, SidebarComponent, MenuMobileComponent, RouterLink],
  templateUrl: './perfil-coordenador.component.html',
  styleUrl: './perfil-coordenador.component.scss',
})
export class PerfilCoordenadorComponent implements OnInit {
  private loginService = inject(LoginService);
  private usuarioService = inject(UsuarioService);
  private responsiveService = inject(ResponsiveService);
  copiado = false;

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  logout() {
    this.loginService.logout();
  }

  usuario = this.loginService.usuarioAutenticado;

  telefone = '';
  titulacaoMaxima = '';
  centroLotacao = '';
  regimeTrabalho = '';

  ngOnInit(): void {
    const usuarioSessao = this.usuario();
    const usuarioId = usuarioSessao.id ?? 0;
    if (!usuarioId) return;

    this.usuarioService.consultarPorId(usuarioId).subscribe({
      next: (usuario: Usuario) => {
        if (usuario.titulacaoMaxima?.nivelTitulo) {
          this.titulacaoMaxima = usuario.titulacaoMaxima.nivelTitulo;
        }
        this.centroLotacao = usuario.centroLotacao ?? '';
      },
    });
  }

  async copiarIdPublico() {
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
