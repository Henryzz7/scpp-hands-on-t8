import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { EMPTY, Observable, catchError, switchMap, tap } from 'rxjs';
import { ResponsiveService } from '../../../utils/responsive.service';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { ConfirmacaoService } from '../../compartilhado/modal-confirmacao/confirmacao.service';
import { LoadingOverlayService } from '../../compartilhado/loading-overlay/loading-overlay.service';
import { FeedbackVisualService } from '../../compartilhado/notificacoes/feedback-visual.service';
import { RequisicaoPaginada } from '../../compartilhado/paginacao/requisicao-paginada';
import { RespostaRequisicao } from '../../compartilhado/paginacao/resposta-requisicao';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { EStatusProjeto, Projeto } from '../../compartilhado/projetos/projetos';
import { Usuario } from '../../compartilhado/usuarios/usuario';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { PainelGestorService } from './painel-gestor.service';

@Component({
  selector: 'app-painel-gestor',
  imports: [SidebarComponent, MenuMobileComponent],
  templateUrl: './painel-gestor.component.html',
  styleUrl: './painel-gestor.component.scss'
})
export class PainelGestorComponent implements OnInit {
  private servico = inject(PainelGestorService);
  private projetoService = inject(ProjetoService);
  private usuarioService = inject(UsuarioService);
  private confirmacao = inject(ConfirmacaoService);
  readonly loading = inject(LoadingOverlayService);
  private router = inject(Router);
  private feedback = inject(FeedbackVisualService);

  respostaRequisicao: RespostaRequisicao<Usuario> = {} as RespostaRequisicao<Usuario>;
  private requisicaoPaginada: RequisicaoPaginada = new RequisicaoPaginada();

  usuariosPendentes: Usuario[] = [];
  projetosAguardandoCentro: Projeto[] = [];
  projetosSubmetidos: Projeto[] = [];
  projetosAguardandoEncerramento: Projeto[] = [];

  private coordenadoresPorId = new Map<number, string>();

  constructor(private responsiveService: ResponsiveService) {}

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  ngOnInit(): void {
    this.consultarPendentes();
    this.consultarProjetos();
  }

  consultarPendentes(): void {
    this.servico.consultarPendentes(this.requisicaoPaginada).subscribe({
      next: (resposta) => {
        this.usuariosPendentes = resposta.content ?? [];
        this.respostaRequisicao = resposta;
      }
    });
  }

  consultarProjetos(): void {
    this.projetoService.consultar().subscribe({
      next: (projetos) => {
        this.atualizarListasProjetos(projetos);
      }
    });
  }

  async aprovar(usuario: Usuario): Promise<void> {
    if (!usuario.id) {
      this.feedback.aviso('Usuário inválido para aprovação.');
      return;
    }

    const confirmado = await this.confirmacao.confirmar('Confirma a aprovação do cadastro?');
    if (!confirmado) {
      return;
    }

    this.processarDecisaoCadastro(
      this.servico.aprovarUsuario(usuario),
      'Aprovando cadastro...',
      'Não foi possível aprovar o cadastro.'
    );
  }

  async reprovar(usuario: Usuario): Promise<void> {
    if (!usuario.id) {
      this.feedback.aviso('Usuário inválido para reprovação.');
      return;
    }

    const motivo = await this.confirmacao.solicitarMotivo({
      titulo: 'Reprovar cadastro',
      mensagem: 'Informe o motivo da reprovação (opcional).',
      placeholder: 'Descreva o motivo...',
      obrigatorio: false,
      confirmarLabel: 'Reprovar',
    });

    if (motivo === null) {
      return;
    }

    this.processarDecisaoCadastro(
      this.servico.reprovarUsuario(usuario, motivo),
      'Reprovando cadastro...',
      'Não foi possível reprovar o cadastro.'
    );
  }

  async aprovarProjeto(projeto: Projeto): Promise<void> {
    if (!projeto.id) {
      this.feedback.aviso('Projeto inválido para aprovação.');
      return;
    }

    const confirmado = await this.confirmacao.confirmar('Confirma a aprovação do projeto?');
    if (!confirmado) {
      return;
    }

    this.processarDecisaoProjeto(
      this.projetoService.avaliar(projeto.id, EStatusProjeto.APROVADO),
      'Aprovando projeto...',
      'Não foi possível aprovar o projeto.'
    );
  }

  async reprovarProjeto(projeto: Projeto): Promise<void> {
    if (!projeto.id) {
      this.feedback.aviso('Projeto inválido para reprovação.');
      return;
    }

    const feedback = await this.confirmacao.solicitarMotivo({
      titulo: 'Reprovar projeto',
      mensagem: 'Informe o motivo da reprovação.',
      placeholder: 'Descreva o motivo...',
      obrigatorio: true,
      confirmarLabel: 'Reprovar',
    });

    if (feedback === null) {
      return;
    }

    this.processarDecisaoProjeto(
      this.projetoService.avaliar(projeto.id, EStatusProjeto.REPROVADO, feedback),
      'Reprovando projeto...',
      'Não foi possível reprovar o projeto.'
    );
  }

  abrirDetalhesProjeto(projeto: Projeto): void {
    if (!projeto.id) {
      this.feedback.aviso('Projeto sem identificador para abrir detalhes.');
      return;
    }

    this.router.navigate(['/painel/gestor/detalhes', projeto.id]);
  }

  abrirAnexarProjeto(projeto: Projeto): void {
    if (!projeto.id) {
      this.feedback.aviso('Projeto sem identificador para anexar comprovantes.');
      return;
    }

    this.router.navigate(['/painel/gestor/anexar', projeto.id]);
  }

  abrirDetalhesUsuario(usuario: Usuario): void {
    if (!usuario.id) {
      this.feedback.aviso('Usuário sem identificador para abrir detalhes.');
      return;
    }

    this.router.navigate(['/painel/gestor/usuarios/detalhes', usuario.id]);
  }

  formatarDataPtBr(valor?: string): string {
    if (!valor) return '-';

    const data = new Date(valor);
    if (Number.isNaN(data.getTime())) {
      const partes = valor.split('-').map((v) => Number(v));
      if (partes.length === 3 && partes.every((v) => !Number.isNaN(v))) {
        const tentativa = new Date(partes[0], partes[1] - 1, partes[2]);
        if (!Number.isNaN(tentativa.getTime())) {
          return new Intl.DateTimeFormat('pt-BR').format(tentativa);
        }
      }
      return valor;
    }

    return new Intl.DateTimeFormat('pt-BR').format(data);
  }

  getCoordenadorLabel(coordenadorId?: number): string {
    const id = Number(coordenadorId ?? 0);
    if (!id) return '-';
    return this.coordenadoresPorId.get(id) ?? `#${id}`;
  }

  acaoUsuarioEmBreve(): void {
    this.feedback.info('Funcionalidade em desenvolvimento para a próxima sprint.');
  }

  private carregarCoordenadores(projetos: Projeto[]): void {
    const ids = [...new Set(projetos.map((p) => Number(p.coordenadorId ?? 0)).filter((id) => id > 0))];

    ids.forEach((id) => {
      if (this.coordenadoresPorId.has(id)) return;

      this.coordenadoresPorId.set(id, `#${id}`);
      this.usuarioService.consultarPorId(id).subscribe({
        next: (usuario) => {
          this.coordenadoresPorId.set(id, usuario?.nome ?? `#${id}`);
        },
        error: () => {
          this.coordenadoresPorId.set(id, `#${id}`);
        }
      });
    });
  }

  private atualizarListasProjetos(projetos: Projeto[]): void {
    this.projetosAguardandoCentro = projetos.filter((projeto) =>
      projeto.status === EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO ||
      projeto.status === EStatusProjeto.AGUARDANDO_APROVACAO
    );
    this.projetosSubmetidos = projetos.filter((projeto) => projeto.status === EStatusProjeto.AGUARDANDO_VALIDACAO);
    this.projetosAguardandoEncerramento = projetos.filter((projeto) => projeto.status === EStatusProjeto.CONCLUIDO);

    this.carregarCoordenadores([
      ...this.projetosAguardandoCentro,
      ...this.projetosSubmetidos,
      ...this.projetosAguardandoEncerramento
    ]);
  }

  private processarDecisaoCadastro(
    requisicao$: Observable<void>,
    mensagemProcessamento: string,
    mensagemErro: string
  ): void {
    this.loading
      .acompanhar(
        requisicao$.pipe(
          switchMap(() =>
            this.servico.consultarPendentes(this.requisicaoPaginada).pipe(
              tap((resposta) => {
                this.usuariosPendentes = resposta.content ?? [];
                this.respostaRequisicao = resposta;
              }),
              catchError(() => {
                this.feedback.aviso('Cadastro atualizado, mas a lista de pendentes não pode ser recarregada.');
                return EMPTY;
              })
            )
          )
        ),
        mensagemProcessamento
      )
      .subscribe({
        error: () => this.feedback.erro(mensagemErro),
      });
  }

  private processarDecisaoProjeto(
    requisicao$: Observable<void>,
    mensagemProcessamento: string,
    mensagemErro: string
  ): void {
    this.loading
      .acompanhar(
        requisicao$.pipe(
          switchMap(() =>
            this.projetoService.consultar().pipe(
              tap((projetos) => {
                this.atualizarListasProjetos(projetos);
              }),
              catchError(() => {
                this.feedback.aviso('Projeto atualizado, mas a lista não pode ser recarregada.');
                return EMPTY;
              })
            )
          )
        ),
        mensagemProcessamento
      )
      .subscribe({
        error: () => this.feedback.erro(mensagemErro),
      });
  }
}

