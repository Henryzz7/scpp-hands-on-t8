import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { NotificacoesGestorComponent } from './notificacoes-gestor.component';
import { NotificacoesGestorService } from './notificacoes-gestor.service';
import { ResponsiveService } from '../../../utils/responsive.service';
import { LoginService } from '../../compartilhado/login/login.service';
import { ETipoUsuario, Usuario } from '../../compartilhado/usuarios/usuario';

describe('NotificacoesGestorComponent', () => {
  let component: NotificacoesGestorComponent;
  let fixture: ComponentFixture<NotificacoesGestorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificacoesGestorComponent],
      providers: [
        provideRouter([]),
        {
          provide: NotificacoesGestorService,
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
            usuarioAutenticado: signal<Usuario>({ id: 1, tipo: ETipoUsuario.GESTOR } as Usuario),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(NotificacoesGestorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

