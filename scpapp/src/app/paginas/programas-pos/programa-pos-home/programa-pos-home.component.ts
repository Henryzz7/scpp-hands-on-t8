import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ResponsiveService } from '../../../utils/responsive.service';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { EStatusProjeto, ETipoProjeto, Projeto } from '../../compartilhado/projetos/projetos';

@Component({
  selector: 'app-programa-pos-home',
  imports: [MenuMobileComponent, SidebarComponent, RouterLink],
  templateUrl: './programa-pos-home.component.html',
  styleUrl: './programa-pos-home.component.scss'
})
export class ProgramaPosHomeComponent implements OnInit {
  private loginService = inject(LoginService);
  private projetoService = inject(ProjetoService);

  private projetos: Projeto[] = [];

  saudacao = signal<string>('');
  nomePrograma = signal<string>('');
  quantidadeProjetos = signal<number>(0);
  usuario = this.loginService.usuarioAutenticado();

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  constructor(private responsiveService: ResponsiveService) { }

  ngOnInit(): void {
    this.definirSaudacao();
    this.nomePrograma.set(this.usuario.nome || 'Programa de Pós-Graduação');
    this.consultarProjetosSubmetidos();
  }

  consultarProjetosSubmetidos(): void {
    this.projetoService.consultar().subscribe({
      next: (projetos) => {
        // Filtra os projetos de Pós-Graduação que aguardam validação do conselho do programa
        this.projetos = projetos.filter((projeto) =>
          projeto.tipo === ETipoProjeto.POS_GRADUACAO &&
          projeto.status === EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_PROGRAMA &&
          this.normalizarTexto(projeto.programaPos) === this.normalizarTexto(this.usuario.nome)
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

  private normalizarTexto(valor?: string | null): string {
    return String(valor ?? '').trim().toUpperCase();
  }
}