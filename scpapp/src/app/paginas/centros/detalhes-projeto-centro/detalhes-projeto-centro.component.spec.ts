import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { DetalhesProjetoCentroComponent } from './detalhes-projeto-centro.component';
import { ResponsiveService } from '../../../utils/responsive.service';
import { LoginService } from '../../compartilhado/login/login.service';
import { PdfService } from '../../compartilhado/pdf/pdf.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';

describe('DetalhesProjetoCentroComponent', () => {
  let component: DetalhesProjetoCentroComponent;
  let fixture: ComponentFixture<DetalhesProjetoCentroComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetalhesProjetoCentroComponent],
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
          useValue: { isMobile: () => false },
        },
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal({ tipo: 'CENTRO_LOTACAO' } as any),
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
                coordenadorId: 2,
                status: 'EM_ANDAMENTO',
                tipo: 'INSTITUCIONAL',
                tipoFinanciamento: 'SEM_FINANCIAMENTO',
                dadosSemFinanciamento: {
                  resumo: 'Resumo',
                  introducao: 'Introdução',
                  objetivos: 'Objetivos',
                  metodologia: 'Metodologia',
                  resultados: 'Resultados',
                  parcerias: 'Parcerias',
                  referencias: 'Referências',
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
            consultarPorId: () => of({ nome: 'Usuário', email: 'usuario@teste.com' } as any),
          },
        },
        {
          provide: PdfService,
          useValue: {
            abrirPdfProjeto: () => of(void 0),
          },
        },
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetalhesProjetoCentroComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
