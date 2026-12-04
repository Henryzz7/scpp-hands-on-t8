import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { EStatus, ETipoUsuario, Usuario } from '../../compartilhado/usuarios/usuario';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { ResponsiveService } from '../../../utils/responsive.service';

@Component({
  selector: 'app-gestor-detalhes-usuario',
  standalone: true,
  imports: [CommonModule, SidebarComponent, MenuMobileComponent, RouterLink],
  templateUrl: './gestor-detalhes-usuario.component.html',
  styleUrl: './gestor-detalhes-usuario.component.scss',
})
export class GestorDetalhesUsuarioComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private usuarioService = inject(UsuarioService);
  private responsiveService = inject(ResponsiveService);

  usuario: Usuario | any = null;
  carregando = false;
  erro = '';

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const idParam = params.get('id');
      const id = Number(idParam);

      if (!idParam || Number.isNaN(id) || id <= 0) {
        this.erro = 'Usuário inválido para consulta.';
        this.usuario = null;
        return;
      }

      this.carregarUsuario(id);
    });
  }

  getTipoLabel(tipo?: string | ETipoUsuario): string {
    if (!tipo) return '-';

    const labels: Record<string, string> = {
      'CENTRO_LOTACAO': 'Centro',
      'COLABORADOR': 'Colaborador',
      'COORDENADOR': 'Coordenador',
      'GESTOR': 'Gestor',
      [ETipoUsuario.POS_GRADUACAO]: 'Pós-Graduação',
    };
    // const labels: Record<ETipoUsuario, string> = {
    //   [ETipoUsuario.CENTRO_LOTACAO]: 'Centro',
    //   [ETipoUsuario.COLABORADOR]: 'Colaborador',
    //   [ETipoUsuario.COORDENADOR]: 'Coordenador',
    //   [ETipoUsuario.GESTOR]: 'Gestor',
    //   [ETipoUsuario.POS_GRADUACAO]: 'POS GRADUACAO',
    // };
    return labels[String(tipo)] ?? String(tipo).replaceAll('_', ' ');
  }

  getStatusLabel(status?: string | EStatus): string {
    if (!status) return '-';

    const labels: Record<string, string> = {
      'ATIVO': 'Ativo',
      'INATIVO': 'Inativo',
      'PENDENTE': 'Pendente',
    };

    return labels[String(status)] ?? String(status);
  }

  getStatusClass(status?: string | EStatus): string {
    if (!status) return 'cinza';
    if (status === 'ATIVO') return 'verde';
    if (status === 'PENDENTE') return 'amarelo';
    return 'cinza';
  }

  getPerfilStatusLabel(usuario: any): string {
    if (!usuario) return '-';
    const tipo = usuario.tipo || usuario.tipoUsuario;
    const status = usuario.status || usuario.statusUsuario;
    return `${this.getTipoLabel(tipo)} - ${this.getStatusLabel(status)}`.trim();
  }

  getCpf(usuario: any): string {
    if (!usuario) return '-';
    return usuario.brasileiro?.cpf ?? usuario.cpf ?? usuario.cpfUsuario ?? '-';
  }

  getCurso(usuario: any): string {
    if (!usuario) return '-';
    return usuario.matricula?.nomeCurso ?? usuario.titulacaoMaxima?.nomeCurso ?? usuario.nomeCurso ?? '-';
  }

  getTitulacao(usuario: any): string {
    if (!usuario) return '-';
    return usuario.titulacaoMaximaUsuario?.nivelTitulo ?? usuario.nivelTitulacaoMaxima ?? '-';
  }

  formatarDataPtBr(valor?: string | number[] | any): string {
    if (!valor) return '-';

    try {
      if (Array.isArray(valor) && valor.length >= 3) {
        const data = new Date(valor[0], valor[1] - 1, valor[2]);
        return new Intl.DateTimeFormat('pt-BR').format(data);
      }

      if (typeof valor === 'string') {
        const apenasData = valor.split('T')[0];
        const partes = apenasData.split('-').map(Number);
        if (partes.length === 3 && !partes.some(Number.isNaN)) {
          const data = new Date(partes[0], partes[1] - 1, partes[2]);
          return new Intl.DateTimeFormat('pt-BR').format(data);
        }
      }
    } catch (e) {
      console.error('Erro ao formatar data:', e);
    }
    return String(valor);
  }

  private carregarUsuario(id: number): void {
    this.carregando = true;
    this.erro = '';
    this.usuario = null;

    this.usuarioService.consultarPorId(id).subscribe({
      next: (resposta: any) => {
        console.log('=== DADOS DO BACK-END ===', resposta);

        this.usuario = resposta?.content || resposta?.data || resposta;
      },
      error: () => {
        this.erro = 'Não foi possível carregar os detalhes do usuário.';
        this.usuario = null;
        this.carregando = false;
      },
      complete: () => {
        this.carregando = false;
      },
    });
  }
}
