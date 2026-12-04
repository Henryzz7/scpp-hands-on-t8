import { Component, inject } from '@angular/core';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { ResponsiveService } from '../../../utils/responsive.service';
import { LoginService } from '../../compartilhado/login/login.service';

@Component({
  selector: 'app-perfil-programa',
  imports: [SidebarComponent, MenuMobileComponent],
  templateUrl: './perfil-programa.component.html',
  styleUrl: './perfil-programa.component.scss'
})
export class PerfilProgramaComponent {
  private loginService = inject(LoginService);
  private responsiveService = inject(ResponsiveService);

  usuario = this.loginService.usuarioAutenticado();

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  logout() {
    this.loginService.logout();
  }
}