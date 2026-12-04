import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';
import { CURSOS_GRADUACAO, CURSOS_POS_GRADUACAO } from '../../../utils/cursos';
import { Validadores } from '../../../utils/validadores';
import { PaisesService } from '../../../utils/paises.services';
import { FeedbackVisualService } from '../../compartilhado/notificacoes/feedback-visual.service';
import {
  EDeficiencia,
  ENacionalidade,
  ERelacaoUfacUsuario,
  ETipoUsuario,
  EVinculo,
  Usuario
} from '../../compartilhado/usuarios/usuario';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { HeaderComponent } from '../componentes/header/header.component';

@Component({
  selector: 'app-cadastro',
  standalone: true,
  imports: [HeaderComponent, ReactiveFormsModule, CommonModule],
  templateUrl: './cadastro.component.html',
  styleUrl: './cadastro.component.scss'
})
export class CadastroComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private usuarioService = inject(UsuarioService);
  private paisesService = inject(PaisesService);
  private feedback = inject(FeedbackVisualService);

  centros: Usuario[] = [];
  listaPaises: any[] = [];

  cadastroForm: FormGroup = this.fb.group({
    primeiroNome: ['', [Validators.required, Validators.pattern(/^[a-zA-ZÀ-ÿ\s]*$/)]],
    sobrenome: ['', [Validators.required, Validators.pattern(/^[a-zA-ZÀ-ÿ\s]*$/)]],
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required, Validators.minLength(6)]],
    confirmarSenha: ['', Validators.required],
    dataNascimento: ['', [Validators.required, Validadores.idadeMinima(16)]],
    relacaoUfac: ['', Validators.required],
    comDeficiencia: ['', Validators.required],
    tipoDeficiencia: [''],
    cpf: ['', [Validadores.cpfValido]],
    tipoVinculo: [''],
    papelUsuario: [''],
    nacionalidade: [''],
    paisEmissor: [''],
    numeroPassaporte: [''],
    validadePassaporte: ['', [Validadores.dataFutura]],
    situacaoAcademica: [''],
    nivelTitulacao: [''],
    nomeCursoTitulacao: [''],
    descricaoTitulacao: [''],
    nivelAcademico: [''],
    nomeCurso: [''],
    faculdade: ['']
  }, {
    validators: [Validadores.senhasIguais('senha', 'confirmarSenha')]
  });

  ngOnInit(): void {
    this.buscarCentrosLotacao();
    this.carregarPaises();
    this.configurarValidacoesDinamicas();
  }

  get relacao() {
    return this.cadastroForm.get('relacaoUfac')?.value;
  }

  get comDeficiencia() {
    return this.cadastroForm.get('comDeficiencia')?.value;
  }

  get vinculo() {
    return this.cadastroForm.get('tipoVinculo')?.value;
  }

  get nac() {
    return this.cadastroForm.get('nacionalidade')?.value;
  }

  get situacao() {
    return this.cadastroForm.get('situacaoAcademica')?.value;
  }

  aplicarMascaraCpf(event: any) {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length > 11) value = value.substring(0, 11);

    if (value.length > 9) {
      value = value.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    } else if (value.length > 6) {
      value = value.replace(/(\d{3})(\d{3})(\d{1,3})/, '$1.$2.$3');
    } else if (value.length > 3) {
      value = value.replace(/(\d{3})(\d{1,3})/, '$1.$2');
    }
    const controlName = event.target.getAttribute('formControlName');
    this.cadastroForm.get(controlName)?.setValue(value, { emitEvent: false });
  }

  carregarPaises() {
    this.paisesService.obterPaises().subscribe({
      next: (paises) => {
        this.listaPaises = paises;
      },
      error: (err) => {
        console.error('Erro ao buscar países da API REST Countries', err);
      }
    });
  }

  cadastrar() {
    if (this.cadastroForm.invalid) {
      this.feedback.aviso('Revise os campos obrigatórios destacados antes de continuar.');
      this.cadastroForm.markAllAsTouched();
      return;
    }

    const formValues = this.cadastroForm.value;
    const payload = this.usuarioService.montarPayloadCadastro(formValues);

    this.usuarioService.salvar(payload).subscribe({
      next: () => {
        this.router.navigate(['cadastro/confirmacao-cadastro']);
      },
      error: (erro) => {
        const msg = erro?.error?.message || erro?.message || 'Erro ao realizar o cadastro. Verifique a conexão.';
        this.feedback.erro(msg);
      }
    });
  }

  buscarCentrosLotacao() {
    this.usuarioService.consultar().subscribe({
      next: (response: any) => {
        this.centros = (response?.content || [])
          .filter((u: any) => u.tipo === 'CENTRO_LOTACAO');
      },
      error: () => {
        this.feedback.erro('Centros de lotação não encontrados.');
      }
    });
  }

  private atualizarValidacoesDinamicas(): void {
  const relacaoInterna = this.relacao === ERelacaoUfacUsuario.INTERNO;
  const relacaoExterna = this.relacao === ERelacaoUfacUsuario.EXTERNO;
  const vinculoDocenteOuTecnico =
    this.vinculo === EVinculo.DOCENTE || this.vinculo === EVinculo.TECNICO_ADMINISTRATIVO;
  const brasileiro = relacaoInterna || (relacaoExterna && this.nac === ENacionalidade.BRASILEIRO);
  const estrangeiro = relacaoExterna && this.nac === ENacionalidade.ESTRANGEIRO;
  const precisaTitulacao =
    (relacaoInterna && vinculoDocenteOuTecnico) ||
    (relacaoExterna && this.situacao === 'FORMADO');
  const precisaMatricula =
    (relacaoInterna && this.vinculo === EVinculo.DISCENTE) ||
    (relacaoExterna && this.situacao === 'ESTUDANTE');

  this.definirValidadores('cpf', brasileiro ? [Validators.required, Validadores.cpfValido] : [Validadores.cpfValido]);
  this.definirValidadores('tipoVinculo', relacaoInterna ? [Validators.required] : []);
  this.definirValidadores('papelUsuario', relacaoInterna && vinculoDocenteOuTecnico ? [Validators.required] : []);
  this.definirValidadores('nacionalidade', relacaoExterna ? [Validators.required] : []);
  this.definirValidadores('paisEmissor', estrangeiro ? [Validators.required] : []);
  this.definirValidadores('numeroPassaporte', estrangeiro ? [Validators.required] : []);
  this.definirValidadores('validadePassaporte', estrangeiro ? [Validators.required, Validadores.dataFutura] : [Validadores.dataFutura]);
  this.definirValidadores('situacaoAcademica', relacaoExterna ? [Validators.required] : []);
  this.definirValidadores('nivelTitulacao', precisaTitulacao ? [Validators.required] : []);
  this.definirValidadores('nomeCursoTitulacao', precisaTitulacao ? [Validators.required] : []);
  this.definirValidadores('nivelAcademico', precisaMatricula ? [Validators.required] : []);
  this.definirValidadores('nomeCurso', precisaMatricula ? [Validators.required] : []);
  this.definirValidadores('faculdade', precisaMatricula ? [Validators.required] : []);
  this.definirValidadores(
    'tipoDeficiencia',
    this.comDeficiencia === EDeficiencia.PESSOA_COM_DEFICIENCIA ? [Validators.required] : []
  );

  if (!relacaoInterna) {
    this.limparCampos(['tipoVinculo', 'papelUsuario']);
  }

  if (!relacaoExterna) {
    this.limparCampos([
      'nacionalidade',
      'paisEmissor',
      'numeroPassaporte',
      'validadePassaporte',
      'situacaoAcademica'
    ]);
  }

  if (!estrangeiro) {
    this.limparCampos(['paisEmissor', 'numeroPassaporte', 'validadePassaporte']);
  }

  if (!precisaTitulacao) {
    this.limparCampos(['nivelTitulacao', 'nomeCursoTitulacao', 'descricaoTitulacao']);
  }

  if (!precisaMatricula) {
    this.limparCampos(['nivelAcademico', 'nomeCurso', 'faculdade']);
  }

  if (this.comDeficiencia !== EDeficiencia.PESSOA_COM_DEFICIENCIA) {
    this.limparCampos(['tipoDeficiencia']);
  }
}

get cursosDisponiveis(): string[] {
  const nivel = this.cadastroForm.get('nivelAcademico')?.value;

  if (nivel === 'GRADUACAO') return CURSOS_GRADUACAO;
  if (nivel === 'POS_GRADUACAO') return CURSOS_POS_GRADUACAO;

  return [];
}

  private configurarValidacoesDinamicas(): void {
  [
    'relacaoUfac',
    'tipoVinculo',
    'nacionalidade',
    'situacaoAcademica',
    'comDeficiencia'
  ].forEach((campo) => {
    this.cadastroForm.get(campo)?.valueChanges.subscribe(() => this.atualizarValidacoesDinamicas());
  });

  this.atualizarValidacoesDinamicas();
}

  private definirValidadores(campo: string, validadores: any[]): void {
    const controle = this.cadastroForm.get(campo);
    if (!controle) return;

    if (validadores.length > 0) {
      controle.setValidators(validadores);
    } else {
      controle.clearValidators();
    }

    controle.updateValueAndValidity({ emitEvent: false });
  }

  private limparCampos(campos: string[]): void {
    campos.forEach((campo) => {
      const controle = this.cadastroForm.get(campo);
      if (!controle || !controle.value) return;
      controle.reset('', { emitEvent: false });
    });
  }
}