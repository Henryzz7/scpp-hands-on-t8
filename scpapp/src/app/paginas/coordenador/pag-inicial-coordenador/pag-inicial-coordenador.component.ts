import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { ResponsiveService } from '../../../utils/responsive.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { EStatusProjeto, Projeto } from '../../compartilhado/projetos/projetos';

@Component({
  selector: 'app-pag-inicial-coordenador',
  standalone: true,
  imports: [SidebarComponent, MenuMobileComponent, RouterLink],
  templateUrl: './pag-inicial-coordenador.component.html',
  styleUrl: './pag-inicial-coordenador.component.scss'
})
export class PagInicialCoordenadorComponent implements OnInit {
  private loginService = inject(LoginService);
  private responsiveService = inject(ResponsiveService);
  private projetoService = inject(ProjetoService);

  saudacao = signal<string>('');
  nomeUsuario = signal<string>('');
  ultimoRascunho = signal<any>(null);

  qtdEmAndamento = signal<number>(0);
  qtdAguardandoCentro = signal<number>(0);
  qtdAguardandoGestor = signal<number>(0);

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  ngOnInit(): void {
    this.definirSaudacao();
    const usuario = this.loginService.usuarioAutenticado();
    this.nomeUsuario.set(usuario.nome || 'Coordenador');

    if (usuario.id) {
      this.projetoService.consultarRascunhos(usuario.id).subscribe({
        next: (rascunhos) => {
          if (rascunhos && rascunhos.length > 0) {
            this.ultimoRascunho.set(rascunhos[rascunhos.length - 1]);
          }
        }
      });

      this.carregarResumoProjetos(usuario.id);
    }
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

  private carregarResumoProjetos(coordenadorId: number): void {
    this.projetoService.consultar().subscribe({
      next: (projetos: Projeto[]) => {
        const meus = (projetos ?? []).filter((p) => !!p.status && p.coordenadorId === coordenadorId);

        this.qtdEmAndamento.set(
          meus.filter((p) => p.status === EStatusProjeto.EM_ANDAMENTO || p.status === EStatusProjeto.APROVADO).length
        );

        this.qtdAguardandoCentro.set(
          meus.filter((p) =>
            p.status === EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO ||
            p.status === EStatusProjeto.AGUARDANDO_APROVACAO // legado
          ).length
        );

        this.qtdAguardandoGestor.set(
          meus.filter((p) => p.status === EStatusProjeto.AGUARDANDO_VALIDACAO).length
        );
      },
      error: () => {
        this.qtdEmAndamento.set(0);
        this.qtdAguardandoCentro.set(0);
        this.qtdAguardandoGestor.set(0);
      }
    });
  }
}
