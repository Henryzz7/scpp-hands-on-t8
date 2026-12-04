import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgxCurrencyDirective } from 'ngx-currency';
import { ResponsiveService } from '../../../utils/responsive.service';
import { MenuMobileComponent } from '../../autenticacao/componentes/menu-mobile/menu-mobile.component';
import { SidebarComponent } from '../../autenticacao/componentes/sidebar/sidebar.component';
import { LoadingOverlayService } from '../../compartilhado/loading-overlay/loading-overlay.service';
import { FeedbackVisualService } from '../../compartilhado/notificacoes/feedback-visual.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { EFinanciamento, EStatusProjeto, ETipoProjeto, Projeto } from '../../compartilhado/projetos/projetos';
import { EDeficiencia, Usuario } from '../../compartilhado/usuarios/usuario';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { LoginService } from '../../compartilhado/login/login.service';

@Component({
  selector: 'app-cadastar-projeto-coordenador',
  standalone: true,
  imports: [
    CommonModule,
    SidebarComponent,
    MenuMobileComponent,
    RouterLink,
    ReactiveFormsModule,
    NgxCurrencyDirective
  ],
  templateUrl: './cadastar-projeto-coordenador.component.html',
  styleUrl: './cadastar-projeto-coordenador.component.scss'
})
export class CadastarProjetoCoordenadorComponent implements OnInit {
  private fb = inject(FormBuilder);
  private projetoService = inject(ProjetoService);
  private usuarioService = inject(UsuarioService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private feedback = inject(FeedbackVisualService);
  readonly loading = inject(LoadingOverlayService);
  private loginService = inject(LoginService);

  etapaAtual: number = 1;
  projetoSubmetido: boolean = false;
  projetoForm: FormGroup;
  rascunhoId: number | null = null;
  projetoEdicaoId: number | null = null;
  modoEdicao = false;
  centros: Usuario[] = [];
  programasPos: Usuario[] = [];
  indexPcd: number[] = [];
  usuarioautenticado = this.loginService.usuarioAutenticado;

  listaODS = [
    { id: 1, nome: 'Erradicação da Pobreza', cor: '#E5243B' },
    { id: 2, nome: 'Fome Zero', cor: '#DDA63A' },
    { id: 3, nome: 'Saúde e Bem-Estar', cor: '#4C9F38' },
    { id: 4, nome: 'Educação de Qualidade', cor: '#C5192D' },
    { id: 5, nome: 'Igualdade de Gênero', cor: '#FF3A21' },
    { id: 6, nome: 'Água Potável e Saneamento', cor: '#26BDE2' },
    { id: 7, nome: 'Energia Limpa e Acessível', cor: '#FCC30B' },
    { id: 8, nome: 'Trabalho Decente e Crescimento', cor: '#A21942' },
    { id: 9, nome: 'Indústria, Inovação e Infraestrutura', cor: '#FD6925' },
    { id: 10, nome: 'Redução das Desigualdades', cor: '#DD1367' },
    { id: 11, nome: 'Cidades e Comunidades Sustentáveis', cor: '#FD9D24' },
    { id: 12, nome: 'Consumo e Produção Responsáveis', cor: '#BF8B2E' },
    { id: 13, nome: 'Ação Contra a Mudança Global do Clima', cor: '#3F7E44' },
    { id: 14, nome: 'Vida na Água', cor: '#0A97D9' },
    { id: 15, nome: 'Vida Terrestre', cor: '#56C02B' },
    { id: 16, nome: 'Paz, Justiça e Instituições Eficazes', cor: '#00689D' },
    { id: 17, nome: 'Parcerias e Meios de Implementação', cor: '#19486A' }
  ];

  odsSelecionados: number[] = [];

  constructor(private responsiveService: ResponsiveService) {
    this.projetoForm = this.fb.group(
      {
        tipoProjeto: ['', Validators.required],
        possuiFinanciamento: ['', Validators.required],
        titulo: ['', Validators.required],
        dataInicio: ['', Validators.required],
        dataFim: ['', Validators.required],
        centroLotacao: ['', Validators.required],
        programaPos: [''],
        curso: [''],
        agenciaFomento: [''],
        valorFomento: [''],
        envolveEtica: ['nao'],
        arquivoComite: [null],
        arquivoAgenciaFomento: [null],
        anexosExtras: [null],
        resumo: ['', Validators.required],
        palavrasChave: [''],
        introducao: [''],
        objetivos: [''],
        metodologia: [''],
        resultados: [''],
        parcerias: [''],
        referencias: [''],
        arquivoProjeto: [null],
        membros: this.fb.array([]),
        incluiPcd: [{ value: false, disabled: true }]
      },
      {
        validators: dateRangeValidator
      }
    );
  }

  ngOnInit(): void {
    this.configurarValidacaoCondicionalProgramaPos();
    this.configurarVinculoProgramaCentro();

    const editarParam = Number(this.route.snapshot.queryParamMap.get('editar'));
    if (Number.isFinite(editarParam) && editarParam > 0) {
      this.modoEdicao = true;
      this.projetoEdicaoId = editarParam;
      this.carregarProjetoParaFormulario(editarParam, 'edicao');
    }

    const rascunhoParam = Number(this.route.snapshot.queryParamMap.get('rascunho'));
    if (Number.isFinite(rascunhoParam) && rascunhoParam > 0) {
      this.carregarProjetoParaFormulario(rascunhoParam, 'rascunho');
    }

    const usuario = this.getUsuarioLogado();
    if (!usuario?.id) return;

    const novo = this.route.snapshot.queryParamMap.get('novo');
    if (novo === 'true') {
      localStorage.removeItem(this.getRascunhoStorageKey(usuario.id));
    }

    const salvo = Number(localStorage.getItem(this.getRascunhoStorageKey(usuario.id)));
    if (Number.isFinite(salvo) && salvo > 0) {
      this.carregarProjetoParaFormulario(salvo, 'rascunho');
    }

    this.buscarCentrosLotacao();
    this.buscarProgramasPos();
  }

  get isMobile() {
    return this.responsiveService.isMobile;
  }

  get temFinanciamento(): boolean {
    return this.projetoForm.get('possuiFinanciamento')?.value === 'sim';
  }

  get pedeCurso(): boolean {
    return this.projetoForm.get('tipoProjeto')?.value === 'pos_graduacao';
  }

  get consultarPpg(): boolean {
    return this.projetoForm.get('tipoProjeto')?.value === 'pos_graduacao';
  }

  get membros(): FormArray {
    return this.projetoForm.get('membros') as FormArray;
  }

  get nomesODSSelecionados() {
    return this.listaODS.filter(o => this.odsSelecionados.includes(o.id));
  }

  get perfilMembro() {
    return this.projetoForm.get('perfil')?.value;
  }

  get envolveEtica() {
    return this.projetoForm.get('envolveEtica')?.value;
  }

  get incluiPcd() {
    return this.projetoForm.get('incluiPcd')?.value;
  }

  private configurarValidacaoCondicionalProgramaPos(): void {
    const tipoProjetoControl = this.projetoForm.get('tipoProjeto');
    const programaPosControl = this.projetoForm.get('programaPos');

    tipoProjetoControl?.valueChanges.subscribe((tipo) => {
      if (tipo === 'pos_graduacao') {
        programaPosControl?.setValidators([Validators.required]);
      } else {
        programaPosControl?.clearValidators();
        programaPosControl?.setValue('');
      }

      programaPosControl?.updateValueAndValidity();
    });

    if (tipoProjetoControl?.value === 'pos_graduacao') {
      programaPosControl?.setValidators([Validators.required]);
      programaPosControl?.updateValueAndValidity();
    }
  }

  private configurarVinculoProgramaCentro(): void {
    this.projetoForm.get('tipoProjeto')?.valueChanges.subscribe(() => {
      this.sincronizarCentroComPrograma();
    });

    this.projetoForm.get('programaPos')?.valueChanges.subscribe(() => {
      this.sincronizarCentroComPrograma();
    });
  }

  private sincronizarCentroComPrograma(): void {
    if (this.projetoForm.get('tipoProjeto')?.value !== 'pos_graduacao') {
      return;
    }

    const programaSelecionado = String(this.projetoForm.get('programaPos')?.value ?? '').trim();
    if (!programaSelecionado) {
      this.projetoForm.get('centroLotacao')?.setValue('');
      return;
    }

    const programa = this.programasPos.find((u) =>
      String(u.nome ?? '').trim().toLowerCase() === programaSelecionado.toLowerCase()
    );

    const centroVinculado = String(programa?.centroLotacao ?? '').trim();
    if (centroVinculado) {
      this.projetoForm.get('centroLotacao')?.setValue(centroVinculado);
    }
  }

  private getUsuarioLogado(): { id?: number } | null {
    try {
      return JSON.parse(sessionStorage.getItem('usuario') ?? '{}');
    } catch {
      return null;
    }
  }

  private getRascunhoStorageKey(coordenadorId: number): string {
    return `rascunho_projeto_${coordenadorId}`;
  }

  private criarMembroForm(dados?: {
    usuarioId?: number | null;
    nome?: string;
    perfil?: string;
    cargaHorariaSemanal?: number;
    valorBolsa?: number;
  }): FormGroup {
    const membro = this.fb.group({
      tipoBusca: ['idPublico'],
      idPublicoBusca: [''],
      cpfBusca: [''],
      usuarioId: [dados?.usuarioId ?? null],
      nome: [{ value: dados?.nome ?? '', disabled: true }],
      perfil: [dados?.perfil ?? 'VOLUNTARIO', Validators.required],
      cargaHorariaSemanal: [dados?.cargaHorariaSemanal ?? 0, Validators.required],
      valorBolsa: [{ value: dados?.valorBolsa ?? 0, disabled: true }]
    });

    membro.get('tipoBusca')?.valueChanges.subscribe(() => {
      membro.patchValue(
        {
          idPublicoBusca: '',
          cpfBusca: '',
          usuarioId: null,
          nome: ''
        },
        { emitEvent: false }
      );
    });

    membro.get('perfil')?.valueChanges.subscribe((valorPerfil) => {
      const controleBolsa = membro.get('valorBolsa');

      if (valorPerfil === 'BOLSISTA' || valorPerfil === 'MONITOR') {
        controleBolsa?.enable();
      } else {
        controleBolsa?.disable();
        controleBolsa?.setValue(0);
      }
    });

    if (membro.get('perfil')?.value === 'BOLSISTA' || membro.get('perfil')?.value === 'MONITOR') {
      membro.get('valorBolsa')?.enable();
    }

    return membro;
  }

  adicionarMembro() {
    this.membros.push(this.criarMembroForm());
  }

  removerMembro(index: number) {
    this.indexPcd = this.indexPcd.filter(item => index !== item);

    if (this.indexPcd.length <= 0) {}

    this.membros.removeAt(index);
  }

  toggleODS(id: number) {
    if (this.odsSelecionados.includes(id)) {
      this.odsSelecionados = this.odsSelecionados.filter(item => item !== id);
    } else {
      this.odsSelecionados.push(id);
    }
  }

  isOdsSelected(id: number): boolean {
    return this.odsSelecionados.includes(id);
  }

  proximaEtapa() {
    if (this.etapaAtual < 7) {
      this.etapaAtual++;
      window.scrollTo(0, 0);
    }
  }

  etapaAnterior() {
    if (this.etapaAtual > 1) {
      this.etapaAtual--;
      window.scrollTo(0, 0);
    }
  }

  irParaEtapa(n: number) {
    this.etapaAtual = n;
  }

    private isBuscaAtiva(index: number, tipo: 'idPublico' | 'cpf'): boolean {
        return this.membros.at(index).get('tipoBusca')?.value === tipo;
    }

    private limparBuscaMembro(index: number, manterCampo: 'idPublicoBusca' | 'cpfBusca'): void {
        const membroForm = this.membros.at(index);
        if (!membroForm) return;

        membroForm.patchValue({
            idPublicoBusca: manterCampo === 'idPublicoBusca' ? '' : membroForm.get('idPublicoBusca')?.value ?? '',
            cpfBusca: manterCampo === 'cpfBusca' ? '' : membroForm.get('cpfBusca')?.value ?? '',
            usuarioId: null,
            nome: ''
        }, { emitEvent: false });
    }

    private membroJaAdicionado(usuarioId: number, indexAtual: number): boolean {
        return this.membros.controls.some((controle, index) => {
            if (index === indexAtual) return false;
            return Number(controle.get('usuarioId')?.value ?? 0) === usuarioId;
        });
    }

    private podeAdicionarMembro(usuario: Usuario | null | undefined, index: number): boolean {
        const usuarioId = Number(usuario?.id ?? 0);
        const usuarioLogadoId = Number(this.getUsuarioLogado()?.id ?? 0);

        if (!usuarioId) return false;

        if (usuarioLogadoId > 0 && usuarioId === usuarioLogadoId) {
            this.feedback.aviso('O coordenador não pode ser adicionado como membro da equipe.');
            this.limparBuscaMembro(index, this.isBuscaAtiva(index, 'cpf') ? 'cpfBusca' : 'idPublicoBusca');
            return false;
        }

        if (this.membroJaAdicionado(usuarioId, index)) {
            this.feedback.aviso('Este usuário já foi adicionado à equipe.');
            this.limparBuscaMembro(index, this.isBuscaAtiva(index, 'cpf') ? 'cpfBusca' : 'idPublicoBusca');
            return false;
        }

        return true;
    }

    buscarIdPublico(uuid: string, index: number) {
        if (!this.isBuscaAtiva(index, 'idPublico')) return;
        const uuidNormalizado = String(uuid ?? '').trim();
        if (!uuidNormalizado || uuidNormalizado.length < 20) return;

        this.usuarioService.consultarPorIdPublico(uuidNormalizado).subscribe(
            {
                next: (usuario: Usuario) => {
                    if (!this.podeAdicionarMembro(usuario, index)) return;

                    if (usuario.deficiencia === EDeficiencia.PESSOA_COM_DEFICIENCIA) {
                        this.projetoForm.patchValue({
                            incluiPcd: true
                        })
                        console.log(this.incluiPcd);

          if (!this.indexPcd.includes(index)) {
            this.indexPcd.push(index);
          }
        }

        const membroForm = this.membros.at(index);

                    membroForm.patchValue({
                        usuarioId: usuario.id,
                        nome: usuario.nome,
                        cpfBusca: usuario.brasileiro?.cpf || ''
                    });
                },
                error: () => {
                    this.feedback.aviso('Usuário não encontrado.');
                    this.limparBuscaMembro(index, 'idPublicoBusca');
                }
            }
        );
    }

    buscarPorCpf(cpf: string, index: number) {
        if (!this.isBuscaAtiva(index, 'cpf')) return;
        const cpfNormalizado = String(cpf ?? '').replace(/\D/g, '');
        if (!cpfNormalizado || cpfNormalizado.length < 11) return;

        this.usuarioService.consultarPorCpf(cpfNormalizado).subscribe(
            {
                next: (usuario: Usuario) => {
                    if (!this.podeAdicionarMembro(usuario, index)) return;

                    const membroForm = this.membros.at(index);

                    membroForm.patchValue({
                        usuarioId: usuario.id,
                        nome: usuario.nome,
                        idPublicoBusca: usuario.idPublico ?? ''
                    });
                },
                error: () => {
                    this.feedback.aviso('Usuário com este CPF não encontrado.');
                    this.limparBuscaMembro(index, 'cpfBusca');
                }
            }
        );
    }

  salvarRascunho() {
    const usuario = this.getUsuarioLogado();
    const usuarioId = usuario?.id ?? 0;


    if (!usuarioId) {
      this.feedback.aviso('Usuário não identificado. Faça login novamente.');
      return;
    }

    const titulo = (this.projetoForm.get('titulo')?.value ?? '').trim();
    const tipoProjeto = (this.projetoForm.get('tipoProjeto')?.value ?? '').trim();
    const tipoFinanciamento = (this.projetoForm.get('possuiFinanciamento')?.value ?? "").trim();

    
    if (!tipoProjeto) {
      this.feedback.aviso('informe o tipo do projeto para salvar o rascunho')
      return;
    }
    
    if (!tipoFinanciamento) {
      this.feedback.aviso('Informe se o projeto possui financiamento')
      return;
    }
    

    if (!titulo) {
      this.feedback.aviso('Informe o título para salvar o rascunho.');
      this.irParaEtapa(3);
      return;
    }

    const payload = this.montarPayloadRascunho(usuarioId);
    // console.log(payload);

     const arquivoComite = this.projetoForm.get('arquivoComite')?.value as File | null;
    const arquivoAgenciaFomento = this.projetoForm.get('arquivoAgenciaFomento')?.value as File | null;
    const anexosExtras = this.projetoForm.get('anexosExtras')?.value as FileList | null;

    this.loading.acompanhar(
      this.projetoService.salvarRascunho(payload, arquivoComite, arquivoAgenciaFomento, anexosExtras),
      'Salvando rascunho...'
    ).subscribe({
      next: (id) => {
        this.rascunhoId = id;
        localStorage.setItem(this.getRascunhoStorageKey(usuarioId), String(id));
        this.feedback.sucesso('Rascunho salvo com sucesso.');
      },
      error: (erro) => {
        console.error('Erro ao salvar rascunho:', erro);
        const msg = erro.error?.message || 'Não foi possível salvar o rascunho.';
        this.feedback.erro(this.mapearErroSalvarRascunho(msg));
      }
    });
  }

  private carregarProjetoParaFormulario(id: number, origem: 'rascunho' | 'edicao') {
    this.projetoService.consultarPorId(id).subscribe({
      next: (projeto) => {
        const usuario = this.getUsuarioLogado();

        if (usuario?.id && projeto?.coordenadorId && projeto.coordenadorId !== usuario.id) {
          this.feedback.aviso('Esse projeto não pertence ao coordenador logado.');
          return;
        }

        if (origem === 'edicao') {
          const status = projeto?.status;
          const podeEditar =
            status === EStatusProjeto.REPROVADO ||
            status === EStatusProjeto.REPROVADO_CONSELHO_CENTRO ||
            status === EStatusProjeto.REPROVADO_CONSELHO_PROGRAMA;

          if (!podeEditar) {
            this.feedback.aviso('Este projeto já foi submetido e só pode ser editado após reprovação.');
            this.router.navigate(['/painel/coordenador/detalhes', id]);
            return;
          }
        }

        this.preencherFormulario(projeto);

        if (origem === 'rascunho') {
          this.rascunhoId = projeto?.id ?? id;
          this.projetoEdicaoId = null;
          this.modoEdicao = false;
        } else {
          this.projetoEdicaoId = projeto?.id ?? id;
          this.rascunhoId = null;
          this.modoEdicao = true;
        }
      },
      error: (erro) => {
        console.error('Erro ao carregar projeto:', erro);
        const msg = erro.error?.message || 'Não foi possível carregar o projeto.';
        this.feedback.erro(msg);
      }
    });
  }

  arquivosParaExcluir: number[] = [];

  removerArquivoAnexoExtra() {
  this.arquivoAnexoExtra = null;
}

  removerArquivoAgenciaFomento() {
    this.arquivoAgenciaFomento = null;
  }
  
  removerArquivoComite() {
    this.arquivoComite = null;
  }

  arquivoComite: any = null;
  arquivoAnexoExtra: any = null;
  arquivoAgenciaFomento: any = null;
  private preencherFormulario(projeto: Projeto) {
    if (!projeto) return;

    this.odsSelecionados = (projeto.ods ?? [])
      .map((o) => Number(o.id))
      .filter((id) => Number.isFinite(id));

    const arquivos = projeto.arquivos ?? [];
    
    this.arquivoAnexoExtra = arquivos.find(arq => arq.tipo === 'ANEXO_EXTRA') ?? null;

    this.arquivoAgenciaFomento = arquivos.find(arq => arq.tipo === 'AGENCIA_FOMENTO') ?? null;

    this.arquivoComite = arquivos.find(arq => arq.tipo === 'COMITE_ETICA') ?? null;

    const tipoProjetoForm =
      projeto.tipo === ETipoProjeto.POS_GRADUACAO
        ? 'pos_graduacao'
        : projeto.tipo === ETipoProjeto.INSTITUCIONAL
          ? 'institucional'
          : '';

    const financiamentoForm =
      projeto.tipoFinanciamento === EFinanciamento.COM_FINANCIAMENTO
        ? 'sim'
        : projeto.tipoFinanciamento === EFinanciamento.SEM_FINANCIAMENTO
          ? 'nao'
          : '';

    const palavrasChave =
      projeto.tipoFinanciamento === EFinanciamento.COM_FINANCIAMENTO
        ? projeto.dadosComFinanciamento?.palavrasChave
        : projeto.dadosSemFinanciamento?.palavrasChave;


    this.projetoForm.patchValue({
      tipoProjeto: tipoProjetoForm,
      possuiFinanciamento: financiamentoForm,
      titulo: projeto.titulo ?? '',
      dataInicio: projeto.dataInicio ?? '',
      dataFim: projeto.dataFim ?? '',
      centroLotacao: projeto.centroLotacao ?? '',
      programaPos: projeto.programaPos ?? '',
      agenciaFomento: projeto.dadosComFinanciamento?.agenciaFinanciadora ?? '',
      valorFomento: projeto.dadosComFinanciamento?.valorFinanciamento ?? '',
      resumo: projeto.dadosComFinanciamento?.resumo ?? projeto.dadosSemFinanciamento?.resumo ?? '',
      introducao: projeto.dadosSemFinanciamento?.introducao ?? '',
      objetivos: projeto.dadosSemFinanciamento?.objetivos ?? '',
      metodologia: projeto.dadosSemFinanciamento?.metodologia ?? '',
      resultados: projeto.dadosSemFinanciamento?.resultados ?? '',
      parcerias: projeto.dadosSemFinanciamento?.parcerias ?? '',
      referencias: projeto.dadosSemFinanciamento?.referencias ?? '',
      palavrasChave: palavrasChave?.join(', ') ?? '',
      incluiPcd: projeto.incluiPcd ?? false
    });
    

    this.membros.clear();

    (projeto.membros ?? []).forEach((membro: any) => {
      const carga = membro?.cargaHoraria ?? 0;
      const formMembro = this.criarMembroForm({
        usuarioId: membro?.usuarioId ?? null,
        nome: '',
        perfil: membro?.perfil ?? 'VOLUNTARIO',
        cargaHorariaSemanal: carga,
        valorBolsa: membro?.valorBolsa ?? 0
      });

      this.membros.push(formMembro);

      if (membro?.usuarioId) {
        this.usuarioService.consultarPorId(membro.usuarioId).subscribe({
          next: (usuario) => formMembro.patchValue({ nome: usuario.nome }),
          error: () => { }
        });
      }
    });
  }

  private montarPayloadRascunho(coordenadorId: number): Partial<Projeto> {
    const raw = this.projetoForm.getRawValue();
    const idAtual = this.rascunhoId ?? this.projetoEdicaoId ?? undefined;

    const payload: Partial<Projeto> = {
      id: idAtual,
      coordenadorId,
      titulo: raw.titulo?.trim(),
      incluiPcd: raw.incluiPcd || false
    };

    if (raw.dataInicio) payload.dataInicio = raw.dataInicio;
    if (raw.dataFim) payload.dataFim = raw.dataFim;
    if (raw.centroLotacao) payload.centroLotacao = raw.centroLotacao;
    if (raw.programaPos) payload.programaPos = raw.programaPos;

    if (raw.tipoProjeto) {
      payload.tipo =
        raw.tipoProjeto === 'pos_graduacao'
          ? ETipoProjeto.POS_GRADUACAO
          : ETipoProjeto.INSTITUCIONAL;
    }

    if (raw.possuiFinanciamento) {
      payload.tipoFinanciamento =
        raw.possuiFinanciamento === 'sim'
          ? EFinanciamento.COM_FINANCIAMENTO
          : EFinanciamento.SEM_FINANCIAMENTO;
    }

    const palavrasChave = (raw.palavrasChave ?? '')
      .split(',')
      .map((p: string) => p.trim())
      .filter(Boolean);

    if (payload.tipoFinanciamento === EFinanciamento.COM_FINANCIAMENTO) {
      const dados: any = {};

      if (raw.valorFomento) dados.valorFinanciamento = Number(raw.valorFomento);
      if (raw.resumo) dados.resumo = raw.resumo;
      if (palavrasChave.length) dados.palavrasChave = palavrasChave;

      if (Object.keys(dados).length) payload.dadosComFinanciamento = dados;
    }

    if (payload.tipoFinanciamento === EFinanciamento.SEM_FINANCIAMENTO) {
      const dados: any = {};

      if (raw.resumo) dados.resumo = raw.resumo;
      if (raw.introducao) dados.introducao = raw.introducao;
      if (raw.objetivos) dados.objetivos = raw.objetivos;
      if (raw.metodologia) dados.metodologia = raw.metodologia;
      if (raw.resultados) dados.resultados = raw.resultados;
      if (raw.parcerias) dados.parcerias = raw.parcerias;
      if (raw.referencias) dados.referencias = raw.referencias;
      if (palavrasChave.length) dados.palavrasChave = palavrasChave;

      if (Object.keys(dados).length) payload.dadosSemFinanciamento = dados;
    }

    if (this.odsSelecionados.length) {
      payload.ods = this.odsSelecionados.map((id) => ({ id }));
    }

    if (raw.membros?.length) {
      const membros = raw.membros
        .filter((m: any) => m?.usuarioId)
        .map((m: any) => ({
          id: m.id ?? undefined,
          usuarioId: m.usuarioId,
          cargaHoraria: m.cargaHorariaSemanal ?? 0,
          valorBolsa: m.valorBolsa ?? 0,
          perfil: m.perfil
        }));

      if (membros.length) payload.membros = membros as any;
    }

    return payload;
  }

  pegarArquivo(event: Event, controlName: string, multiple = false) {
    const input = event.target as HTMLInputElement;
    const files = input.files;

    if (!files || files.length === 0) {
      this.projetoForm.get(controlName)?.setValue(null);
      return;
    }

    this.projetoForm.get(controlName)?.setValue(multiple ? files : files[0]);
  }

  finalizar() {
    if (this.projetoForm.invalid) {
      this.feedback.aviso('Existem campos obrigatórios não preenchidos. Por favor, revise o formulário.');
      this.projetoForm.markAllAsTouched();
      return;
    }

    if (this.odsSelecionados.length === 0) {
      this.feedback.aviso('Selecione pelo menos um Objetivo de Desenvolvimento Sustentável (ODS) na Etapa 6.');
      this.irParaEtapa(6);
      return;
    }

    const usuario = this.getUsuarioLogado();
    const usuarioId = usuario?.id ?? 0;

    if (!usuarioId) {
      this.feedback.aviso('Usuário não identificado. Faça login novamente.');
      return;
    }

    const payload = this.projetoService.montarPayloadCadastro(
      this.projetoForm.getRawValue(),
      this.odsSelecionados,
      usuarioId
    );

    if (this.rascunhoId || this.projetoEdicaoId) {
      payload.id = this.rascunhoId ?? this.projetoEdicaoId ?? undefined;
    }

    payload.status =
      payload.tipo === ETipoProjeto.POS_GRADUACAO
        ? EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_PROGRAMA
        : EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_CENTRO;

    // console.log('Payload enviado:', payload);

    const arquivoComite = this.projetoForm.get('arquivoComite')?.value as File | null;
    const arquivoAgenciaFomento = this.projetoForm.get('arquivoAgenciaFomento')?.value as File | null;
    const anexosExtras = this.projetoForm.get('anexosExtras')?.value as FileList | null;

    const deveAtualizar = this.modoEdicao || (this.rascunhoId !== null && this.rascunhoId !== undefined);

    const requisicao = deveAtualizar
      ? this.projetoService.atualizar(payload, arquivoComite, arquivoAgenciaFomento, anexosExtras)
      : this.projetoService.salvar(payload, arquivoComite, arquivoAgenciaFomento, anexosExtras);

    this.loading.acompanhar(
      requisicao,
      'Submetendo projeto para análise...'
    ).subscribe({
      next: (response) => {
        // console.log('Sucesso:', response);
        localStorage.removeItem(this.getRascunhoStorageKey(usuarioId));
        this.projetoSubmetido = true;
        window.scrollTo(0, 0);
      },
      error: (erro) => {
        console.error('Erro:', erro);
        const msg = erro.error?.message || 'Ocorreu um erro ao submeter o projeto. Tente novamente.';
        this.feedback.erro(msg);
      }
    });
  }

  private mapearErroSalvarRascunho(erro: unknown): string {
    const mensagem = String(erro ?? '').toLowerCase();

    if (
      mensagem.includes('duplicate entry') &&
      (
        mensagem.includes('com_financiamento') ||
        mensagem.includes('sem_financiamento') ||
        mensagem.includes('projeto_id')
      )
    ) {
      return 'Este rascunho já foi salvo anteriormente. Recarregue a página e tente novamente.';
    }

    if (
      mensagem.includes('ja submetido') ||
      mensagem.includes('s? ? poss?vel editar ap?s reprova??o') ||
      mensagem.includes('só é possível editar após reprovação')
    ) {
      return 'Este projeto já foi submetido e não pode mais ser salvo como rascunho.';
    }

    return String(erro ?? 'Não foi possível salvar o rascunho.');
  }

  buscarCentrosLotacao() {
    this.usuarioService.consultar().subscribe({
      next: (response: any) => {
        this.centros = (response?.content || []).filter(
          (u: any) => u.tipo === 'CENTRO_LOTACAO'
        );
      },
      error: () => {
        this.feedback.erro('Centros de lotação não encontrados.');
      }
    });
  }

  buscarProgramasPos() {
    this.usuarioService.consultar().subscribe({
      next: (response: any) => {
        this.programasPos = (response?.content || []).filter(
          (u: any) => u.tipo === 'PROGRAMA_POS'
        );
        this.sincronizarCentroComPrograma();
      },
      error: () => {
        this.feedback.erro('Programas de pós-graduação não encontrados.');
      }
    });
  }
}

export const dateRangeValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const inicio = control.get('dataInicio')?.value;
  const fim = control.get('dataFim')?.value;

  if (inicio && fim && new Date(fim) < new Date(inicio)) {
    return { dateRangeInvalid: true };
  }

  return null;
};
