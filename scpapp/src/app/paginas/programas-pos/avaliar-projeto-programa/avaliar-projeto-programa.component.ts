import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { of, switchMap } from 'rxjs';

import { ResponsiveService } from '../../../utils/responsive.service';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { LoadingOverlayService } from '../../compartilhado/loading-overlay/loading-overlay.service';
import { ConfirmacaoService } from '../../compartilhado/modal-confirmacao/confirmacao.service';
import { FeedbackVisualService } from '../../compartilhado/notificacoes/feedback-visual.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { EStatusProjeto, ETipoArquivo, Projeto } from '../../compartilhado/projetos/projetos';

type MetodoAprovacaoPrograma = 'CONSELHO' | 'AD_REFERENDUM';

@Component({
  selector: 'app-avaliar-projeto-programa',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent, MenuMobileComponent],
  templateUrl: './avaliar-projeto-programa.component.html',
  styleUrl: './avaliar-projeto-programa.component.scss'
})
export class AvaliarProjetoProgramaComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private projetoService = inject(ProjetoService);
  private loading = inject(LoadingOverlayService);
  private responsiveService = inject(ResponsiveService);
  private feedback = inject(FeedbackVisualService);
  private confirmacao = inject(ConfirmacaoService);

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  projetoId = Number(this.route.snapshot.paramMap.get('id'));
  projetoTitulo = signal<string>('-');
  erro = '';
  isSalvando = false;

  projeto?: Projeto;
  metodoAprovacao: MetodoAprovacaoPrograma | '' = '';
  arquivoSelecionado: File | null = null;
  nomeArquivoSelecionado = '';
  documentoAtual = '';

  get projetoIdValido(): boolean {
    return !Number.isNaN(this.projetoId) && this.projetoId > 0;
  }

  get podeAprovar(): boolean {
    return !!this.metodoAprovacao && (!!this.arquivoSelecionado || !!this.documentoAtual);
  }

  get descricaoDocumento(): string {
    return this.nomeArquivoSelecionado || this.documentoAtual || 'Nenhum PDF selecionado.';
  }

  get possuiDocumentoDisponivel(): boolean {
    return !!this.arquivoSelecionado || !!this.documentoAtual;
  }

  get metodoSelecionadoLabel(): string {
    if (this.metodoAprovacao === 'AD_REFERENDUM') {
      return 'Ad referendum';
    }

    if (this.metodoAprovacao === 'CONSELHO') {
      return 'Conselho';
    }

    return 'Pendente';
  }

  get statusDocumentoLabel(): string {
    if (this.arquivoSelecionado) {
      return 'Novo PDF';
    }

    if (this.documentoAtual) {
      return 'PDF atual';
    }

    return 'Pendente';
  }

  get mensagemOrientacao(): string {
    if (!this.metodoAprovacao && !this.possuiDocumentoDisponivel) {
      return 'Selecione o método de aprovação e anexe o PDF da decisão para concluir a avaliação.';
    }

    if (!this.metodoAprovacao) {
      return 'Selecione o método de aprovação para liberar o envio.';
    }

    if (!this.possuiDocumentoDisponivel) {
      return 'Anexe o PDF da decisão para liberar o envio.';
    }

    if (this.metodoAprovacao === 'AD_REFERENDUM') {
      return 'O ad referendum registra uma aprovação preliminar do programa e mantém o projeto nesta etapa até a deliberação final do conselho.';
    }

    return 'Tudo pronto para encaminhar o projeto ao centro.';
  }

  ngOnInit(): void {
    if (!this.projetoIdValido) {
      this.exibirErro('Projeto inválido para avaliação.', 'Projeto inválido para avaliação.', true);
      return;
    }

    this.projetoService.consultarPorId(this.projetoId).subscribe({
      next: (projeto) => {
        this.projeto = projeto;
        this.projetoTitulo.set(projeto?.titulo || '-');
        this.documentoAtual = this.obterDocumentoAtual(projeto);
        this.erro = '';
      },
      error: (erro) => {
        this.exibirErro(erro, 'Não foi possível carregar o projeto.', true);
      },
    });
  }

  cancelar(): void {
    if (this.projetoIdValido) {
      this.router.navigate(['/painel/programa-pos/projetos']);
      return;
    }

    this.router.navigate(['/painel/programa-pos/home']);
  }

  selecionarArquivo(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const arquivo = input.files && input.files.length > 0 ? input.files[0] : null;

    if (!arquivo) {
      this.arquivoSelecionado = null;
      this.nomeArquivoSelecionado = '';
      return;
    }

    if (!this.ehPdfValido(arquivo)) {
      this.arquivoSelecionado = null;
      this.nomeArquivoSelecionado = '';
      input.value = '';
      this.feedback.aviso('Envie somente arquivos PDF.');
      return;
    }

    this.arquivoSelecionado = arquivo;
    this.nomeArquivoSelecionado = arquivo.name;
  }

  async aprovar(evento: Event): Promise<void> {
    evento.preventDefault();

    if (!this.projetoIdValido || !this.projeto?.id) {
      this.feedback.aviso('Projeto inválido para avaliação.');
      return;
    }

    if (this.erro) {
      return;
    }

    if (!this.metodoAprovacao) {
      this.feedback.aviso('Selecione o método de aprovação para continuar.');
      return;
    }

    if (!this.arquivoSelecionado && !this.documentoAtual) {
      this.feedback.aviso('Anexe o PDF da decisão para continuar.');
      return;
    }

    const metodo = this.metodoAprovacao === 'AD_REFERENDUM' ? 'ad referendum' : 'conselho';
    const confirmado = await this.confirmacao.confirmar(
      `Confirma a aprovação do projeto pelo programa via ${metodo}?`
    );

    if (!confirmado) {
      return;
    }

    this.isSalvando = true;

    if (this.metodoAprovacao === 'AD_REFERENDUM') {
      const requisicao$ = this.arquivoSelecionado
        ? this.projetoService.anexarAtaCentro(this.projeto.id, this.arquivoSelecionado)
        : of(void 0);

      this.loading.acompanhar(requisicao$, 'Registrando ad referendum...').subscribe({
        next: () => {
          this.feedback.sucesso(
            'Ad referendum registrado com sucesso. O projeto permanece na etapa do programa até a deliberação final do conselho.'
          );
          this.router.navigate(['/painel/programa-pos/detalhes', this.projeto!.id]);
        },
        error: (erro) => {
          this.isSalvando = false;
          this.exibirErro(erro, 'Não foi possível registrar o ad referendum.');
        },
        complete: () => {
          this.isSalvando = false;
        }
      });

      return;
    }

    const requisicao$ = this.arquivoSelecionado
      ? this.projetoService
          .anexarAtaCentro(this.projeto.id, this.arquivoSelecionado)
          .pipe(
            switchMap(() =>
              this.projetoService.avaliar(this.projeto!.id!, EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO)
            )
          )
      : this.projetoService.avaliar(this.projeto.id, EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO);

    this.loading.acompanhar(requisicao$, 'Encaminhando ao centro...').subscribe({
      next: () => {
        this.feedback.sucesso('Projeto encaminhado ao centro com sucesso.');
        this.router.navigate(['/painel/programa-pos/projetos']);
      },
      error: (erro) => {
        this.isSalvando = false;
        this.exibirErro(erro, 'Não foi possível encaminhar o projeto ao centro.');
      },
      complete: () => {
        this.isSalvando = false;
      }
    });
  }

  async reprovar(): Promise<void> {
    if (!this.projetoIdValido || !this.projeto?.id) {
      this.feedback.aviso('Projeto inválido para avaliação.');
      return;
    }

    if (this.erro) {
      return;
    }

    const motivo = await this.confirmacao.solicitarMotivo({
      titulo: 'Reprovar projeto',
      mensagem: 'Informe o motivo da reprovação pelo programa.',
      placeholder: 'Descreva o motivo...',
      obrigatorio: true,
      confirmarLabel: 'Reprovar'
    });

    if (motivo === null) {
      return;
    }

    this.isSalvando = true;
    this.loading
      .acompanhar(
        this.projetoService.avaliar(this.projeto.id, EStatusProjeto.REPROVADO_CONSELHO_PROGRAMA, motivo),
        'Reprovando projeto...'
      )
      .subscribe({
        next: () => {
          this.feedback.sucesso('Projeto reprovado com sucesso.');
          this.router.navigate(['/painel/programa-pos/projetos']);
        },
        error: (erro) => {
          this.isSalvando = false;
          this.exibirErro(erro, 'Não foi possível reprovar o projeto.');
        },
        complete: () => {
          this.isSalvando = false;
        }
      });
  }

  private exibirErro(erro: unknown, fallback: string, manterNaTela = false): void {
    const mensagem = this.extrairMensagemErro(erro) || fallback;
    this.feedback.erro(mensagem);
    this.erro = manterNaTela ? mensagem : '';
  }

  private extrairMensagemErro(erro: unknown): string {
    if (typeof erro === 'string') return erro.trim();
    if (!erro || typeof erro !== 'object') return '';

    const erroHttp = erro as { error?: { message?: string } | string; message?: string };
    const mensagem = typeof erroHttp.error === 'string'
      ? erroHttp.error
      : erroHttp.error?.message || erroHttp.message;

    return String(mensagem ?? '').trim();
  }

  private obterDocumentoAtual(projeto: Projeto): string {
    const arquivo = (projeto.arquivos ?? []).find((item) => item.tipo === ETipoArquivo.ATA_APROVACAO_CENTRO);
    if (!arquivo) {
      return '';
    }

    const ultimaParte = String(arquivo.url ?? '').split('/').pop()?.trim();
    return ultimaParte || 'Documento já anexado.';
  }

  private ehPdfValido(arquivo: File): boolean {
    const nome = arquivo.name?.toLowerCase() ?? '';
    return arquivo.type === 'application/pdf' || nome.endsWith('.pdf');
  }
}
