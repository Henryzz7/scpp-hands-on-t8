import { Component, inject, OnInit } from '@angular/core';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { ResponsiveService } from '../../../utils/responsive.service';
import { PerfilAlunoService } from './perfil-aluno.service';
import { Usuario } from '../../compartilhado/usuarios/usuario';
import { LoginService } from '../../compartilhado/login/login.service';
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-perfil-aluno',
  imports: [SidebarComponent, MenuMobileComponent, RouterLink],
  templateUrl: './perfil-aluno.component.html',
  styleUrl: './perfil-aluno.component.scss'
})
export class PerfilAlunoComponent implements OnInit {
  
  private perfilServico = inject(PerfilAlunoService);
  private loginService = inject(LoginService)
  usuarioInfo: Usuario | null = null;
  copiado = false;


  get isMobile() {
    return this.responsiveService.isMobile;
  }

  constructor(private responsiveService: ResponsiveService) { }

  ngOnInit(): void {
    this.consultarInfo();
  }

  logout() {
    this.loginService.logout()
  }

  consultarInfo(): void {
    this.perfilServico.consultarInfo().subscribe({
      next: resposta => {
        this.usuarioInfo = resposta;
      }
    });
  }

  getIdPublico(): string | undefined {
    return this.usuarioInfo?.idPublico || this.loginService.usuarioAutenticado().idPublico;
  }

  async copiarIdPublico() {
    const idPublico = this.getIdPublico();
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
