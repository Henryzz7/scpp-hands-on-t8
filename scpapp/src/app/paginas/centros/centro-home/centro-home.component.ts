import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ResponsiveService } from '../../../utils/responsive.service';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { EStatusProjeto, Projeto } from '../../compartilhado/projetos/projetos';



@Component({
  selector: 'app-centro-home',
  imports: [MenuMobileComponent, SidebarComponent, RouterLink],
  templateUrl: './centro-home.component.html',
  styleUrl: './centro-home.component.scss'
})
export class CentroHomeComponent implements OnInit {
  private loginService = inject(LoginService);
  private projetoService = inject(ProjetoService);

  private projetos: Projeto[] = [];

  saudacao = signal<string>('');
  nomeCentro = signal<string>('');
  quantidadeProjetos = signal<number>(0);
  usuario = this.loginService.usuarioAutenticado();

  get isMobile() {
    return this.responsiveService.isMobile;
  }
  constructor(private responsiveService: ResponsiveService) { }

  ngOnInit(): void {
    this.definirSaudacao();
    this.nomeCentro.set(this.usuario.nome || 'Centro');
    this.consultarProjetosSubmetidos();
  }

  consultarProjetosSubmetidos(): void {
    this.projetoService.consultar().subscribe({
      next: (projetos) => {

        // filtra os projetos que aguardam validação do centro de lotação
        // E
        // tem o nome do centro de lotação igual ao nome do centro
        this.projetos = projetos.filter((projeto) =>
          projeto.centroLotacao === this.usuario.nome && /* E */ projeto.status === EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO
        );

        this.quantidadeProjetos.set(this.projetos.length);
      }
    });
  }

  private definirSaudacao(): void {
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
