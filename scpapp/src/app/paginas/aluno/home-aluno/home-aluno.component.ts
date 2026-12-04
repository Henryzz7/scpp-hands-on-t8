import { Component, inject, signal } from '@angular/core';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { ResponsiveService } from '../../../utils/responsive.service';
import { LoginService } from '../../compartilhado/login/login.service';
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-home-aluno',
  imports: [SidebarComponent, MenuMobileComponent, RouterLink],
  templateUrl: './home-aluno.component.html',
  styleUrl: './home-aluno.component.scss'
})
export class HomeAlunoComponent {

  private loginService = inject(LoginService);
  get isMobile() {
    return this.responsiveService.isMobile;
  }

  constructor(private responsiveService: ResponsiveService) {}

   saudacao = signal<string>('');
  nomeUsuario = signal<string>('');

  ngOnInit(): void {
    this.definirSaudacao();
    // Obtém o nome do usuário que foi salvo no sinal do LoginService durante o login
    const usuario = this.loginService.usuarioAutenticado();
    this.nomeUsuario.set(usuario.nome || 'Aluno');
  }

  definirSaudacao(): void {
    const hora = new Date().getHours();
    if (hora >= 5 && hora < 12) {
      this.saudacao.set('Bom dia');
    } else if (hora >= 12 && hora < 18) {
      this.saudacao.set('Boa tarde');
    } else {
      this.saudacao.set('Boa noite');
    }
  }


}


