import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { ResponsiveService } from '../../../utils/responsive.service';
import { FeedbackVisualService } from '../../compartilhado/notificacoes/feedback-visual.service';
import { LoginService } from '../../compartilhado/login/login.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { EStatusProjeto, ETipoProjeto } from '../../compartilhado/projetos/projetos';
import { ProgramaPosHomeComponent } from './programa-pos-home.component';

describe('ProgramaPosHomeComponent', () => {
  let component: ProgramaPosHomeComponent;
  let fixture: ComponentFixture<ProgramaPosHomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProgramaPosHomeComponent],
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
            consultar: () => of([
              {
                id: 1,
                tipo: ETipoProjeto.POS_GRADUACAO,
                programaPos: 'Programa Teste',
                status: EStatusProjeto.AGUARDANDO_VALIDACAO_PROGRAMA
              }
            ] as any)
          }
        },
        {
          provide: FeedbackVisualService,
          useValue: {
            info: () => {},
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProgramaPosHomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
