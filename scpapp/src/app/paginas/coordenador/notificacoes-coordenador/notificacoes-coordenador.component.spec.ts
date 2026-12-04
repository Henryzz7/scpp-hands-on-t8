import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { NotificacoesCoordenadorComponent } from './notificacoes-coordenador.component';
import { NotificacoesCoordenadorService } from './notificacoes-coordenador.service';
import { ResponsiveService } from '../../../utils/responsive.service';
import { LoginService } from '../../compartilhado/login/login.service';
import { ETipoUsuario, Usuario } from '../../compartilhado/usuarios/usuario';

describe('NotificacoesCoordenadorComponent', () => {
  let component: NotificacoesCoordenadorComponent;
  let fixture: ComponentFixture<NotificacoesCoordenadorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificacoesCoordenadorComponent],
      providers: [
        provideRouter([]),
        {
          provide: NotificacoesCoordenadorService,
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
            usuarioAutenticado: signal<Usuario>({ id: 1, tipo: ETipoUsuario.COORDENADOR } as Usuario),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(NotificacoesCoordenadorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

