import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { DetalhesProjetoCoordenadorComponent } from './detalhes-projeto-coordenador.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { PdfService } from '../../compartilhado/pdf/pdf.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { ResponsiveService } from '../../../utils/responsive.service';
import { EFinanciamento, EStatusProjeto, ETipoProjeto } from '../../compartilhado/projetos/projetos';

describe('DetalhesProjetoCoordenadorComponent', () => {
  let component: DetalhesProjetoCoordenadorComponent;
  let fixture: ComponentFixture<DetalhesProjetoCoordenadorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetalhesProjetoCoordenadorComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ id: '1' }))
          }
        },
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal({
              id: 1,
              nome: 'Coordenador Teste',
              email: 'coordenador@teste.com',
              tipo: 'COORDENADOR',
              idPublico: 'abc-123'
            } as any),
            logout: jasmine.createSpy('logout'),
          }
        },
        {
          provide: ResponsiveService,
          useValue: {
            isMobile: signal(false)
          }
        },
        {
          provide: ProjetoService,
          useValue: {
            consultarPorId: () => of({
              id: 1,
              titulo: 'Projeto Teste',
              status: EStatusProjeto.APROVADO,
              tipo: ETipoProjeto.INSTITUCIONAL,
              tipoFinanciamento: EFinanciamento.SEM_FINANCIAMENTO,
              centroLotacao: 'Centro Teste',
              coordenadorId: 1,
              dataInicio: '2026-01-01',
              dataFim: '2026-12-31',
              dadosSemFinanciamento: {
                resumo: 'Resumo',
                palavrasChave: ['teste']
              },
              membros: [],
              ods: [],
              arquivos: []
            })
          }
        },
        {
          provide: UsuarioService,
          useValue: {
            consultarPorId: () => of({ nome: 'Coordenador Teste', email: 'coordenador@teste.com' } as any)
          }
        },
        {
          provide: PdfService,
          useValue: {
            abrirPdfProjeto: () => of(void 0)
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DetalhesProjetoCoordenadorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

