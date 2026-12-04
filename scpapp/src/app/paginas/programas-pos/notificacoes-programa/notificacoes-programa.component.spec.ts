import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { ResponsiveService } from '../../../utils/responsive.service';
import { FeedbackVisualService } from '../../compartilhado/notificacoes/feedback-visual.service';
import { LoginService } from '../../compartilhado/login/login.service';
import { NotificacoesProgramaService } from './notificacoes-programa.service';
import { NotificacoesProgramaComponent } from './notificacoes-programa.component';

describe('NotificacoesProgramaComponent', () => {
  let component: NotificacoesProgramaComponent;
  let fixture: ComponentFixture<NotificacoesProgramaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificacoesProgramaComponent],
      providers: [
        provideRouter([]),
        {
          provide: NotificacoesProgramaService,
          useValue: {
            notificacoes$: of([]),
            carregarPendentes: () => {},
            conectar: () => {},
            marcarComoLida: () => {},
          },
        },
        {
          provide: ResponsiveService,
          useValue: {
            isMobile: signal(false),
            isTablet: signal(false),
          },
        },
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal({ id: 1, nome: 'Programa Teste', tipo: 'POS_GRADUACAO' } as any),
            logout: () => {},
          },
        },
        {
          provide: FeedbackVisualService,
          useValue: {
            info: () => {},
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(NotificacoesProgramaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
