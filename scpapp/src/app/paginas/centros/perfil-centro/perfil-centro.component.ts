import { Login } from './../../compartilhado/usuarios/usuario';
import { Component, inject } from '@angular/core';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { ResponsiveService } from '../../../utils/responsive.service';
import { LoginService } from '../../compartilhado/login/login.service';

@Component({
  selector: 'app-perfil-centro',
  imports: [SidebarComponent, MenuMobileComponent],
  templateUrl: './perfil-centro.component.html',
  styleUrl: './perfil-centro.component.scss'
})
export class PerfilCentroComponent {
    private loginService = inject(LoginService);


    get isMobile() {
        return this.responsiveService.isMobile;
    }

    constructor(private responsiveService: ResponsiveService) {}

    logout() {
    this.loginService.logout()
    }


}
