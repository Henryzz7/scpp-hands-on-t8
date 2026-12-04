import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { ResponsiveService } from '../../../utils/responsive.service';
import { FeedbackVisualService } from '../../compartilhado/notificacoes/feedback-visual.service';
import { LoginService } from '../../compartilhado/login/login.service';
import { PdfService } from '../../compartilhado/pdf/pdf.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { DetalhesProjetoProgramaComponent } from './detalhes-projeto-programa.component';

describe('DetalhesProjetoProgramaComponent', () => {
  let component: DetalhesProjetoProgramaComponent;
  let fixture: ComponentFixture<DetalhesProjetoProgramaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetalhesProjetoProgramaComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ id: '1' })),
          },
        },
        {
          provide: ResponsiveService,
          useValue: { isMobile: signal(false) },
        },
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal({ id: 1, nome: 'Programa Teste', tipo: 'POS_GRADUACAO' } as any),
            logout: () => {},
          },
        },
        {
          provide: ProjetoService,
          useValue: {
            consultarPorId: () =>
              of({
                id: 1,
                titulo: 'Projeto Teste',
                dataInicio: '2026-01-01',
                dataFim: '2026-12-31',
                centroLotacao: 'Centro',
                programaPos: 'Programa Teste',
                coordenadorId: 2,
                status: 'AGUARDANDO_VALIDACAO_PROGRAMA',
                tipo: 'POS_GRADUACAO',
                tipoFinanciamento: 'SEM_FINANCIAMENTO',
                dadosSemFinanciamento: {
                  resumo: 'Resumo',
                  introducao: 'Introducao',
                  objetivos: 'Objetivos',
                  metodologia: 'Metodologia',
                  resultados: 'Resultados',
                  parcerias: 'Parcerias',
                  referencias: 'Referencias',
                  palavrasChave: ['teste'],
                },
                ods: [{ id: 1 }],
                membros: [{ usuarioId: 3, perfil: 'VOLUNTARIO', cargaHoraria: 20 }],
                arquivos: [],
              }),
          },
        },
        {
          provide: UsuarioService,
          useValue: {
            consultarPorId: () => of({ nome: 'Usuario', email: 'usuario@teste.com' } as any),
          },
        },
        {
          provide: PdfService,
          useValue: {
            abrirPdfProjeto: () => of(void 0),
          },
        },
        {
          provide: FeedbackVisualService,
          useValue: {
            aviso: () => {},
            erro: () => {},
            info: () => {},
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DetalhesProjetoProgramaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
