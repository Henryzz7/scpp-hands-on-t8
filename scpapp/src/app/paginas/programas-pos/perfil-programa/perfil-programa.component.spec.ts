import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ResponsiveService } from '../../../utils/responsive.service';
import { FeedbackVisualService } from '../../compartilhado/notificacoes/feedback-visual.service';
import { LoginService } from '../../compartilhado/login/login.service';
import { PerfilProgramaComponent } from './perfil-programa.component';

describe('PerfilProgramaComponent', () => {
  let component: PerfilProgramaComponent;
  let fixture: ComponentFixture<PerfilProgramaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PerfilProgramaComponent],
      providers: [
        provideRouter([]),
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal({ id: 1, tipo: 'POS_GRADUACAO' } as any),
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
          provide: FeedbackVisualService,
          useValue: {
            info: () => {},
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PerfilProgramaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
