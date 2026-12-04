import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { ResponsiveService } from '../../../utils/responsive.service';
import { LoadingOverlayService } from '../../compartilhado/loading-overlay/loading-overlay.service';
import { LoginService } from '../../compartilhado/login/login.service';
import { FeedbackVisualService } from '../../compartilhado/notificacoes/feedback-visual.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { EStatusProjeto, ETipoProjeto, Projeto } from '../../compartilhado/projetos/projetos';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { PainelProjetosProgramaComponent } from './painel-projetos-programa.component';

describe('PainelProjetosProgramaComponent', () => {
  let component: PainelProjetosProgramaComponent;
  let fixture: ComponentFixture<PainelProjetosProgramaComponent>;
  let router: Router;

  const projetoBase: Projeto = {
    id: 1,
    titulo: 'Projeto Teste',
    dataInicio: '2026-01-01',
    dataFim: '2026-12-31',
    centroLotacao: 'Centro Teste',
    coordenadorId: 99,
    tipo: ETipoProjeto.POS_GRADUACAO,
    tipoFinanciamento: null as any,
    programaPos: 'Programa Teste',
    status: EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO_PROGRAMA,
    incluiPcd: false
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PainelProjetosProgramaComponent],
      providers: [
        provideRouter([]),
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal({ id: 1, nome: 'Programa Teste', tipo: 'POS_GRADUACAO' } as any),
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
            consultar: () => of([{ ...projetoBase }])
          }
        },
        {
          provide: FeedbackVisualService,
          useValue: {
            aviso: jasmine.createSpy('aviso'),
            erro: jasmine.createSpy('erro'),
            sucesso: jasmine.createSpy('sucesso'),
            info: jasmine.createSpy('info'),
          }
        },
        {
          provide: UsuarioService,
          useValue: {
            consultarPorId: () => of({ id: 99, nome: 'Coordenador Teste' } as any)
          }
        },
        {
          provide: LoadingOverlayService,
          useValue: {
            ativo: signal(false),
            acompanhar: <T>(fonte$: T) => fonte$
          }
        }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);

    fixture = TestBed.createComponent(PainelProjetosProgramaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('deve navegar para a tela de avaliacao', () => {
    component.abrirTelaAvaliacao({ ...projetoBase });

    expect(router.navigate).toHaveBeenCalledWith(['/painel/programa-pos/avaliar', 1]);
  });
});
