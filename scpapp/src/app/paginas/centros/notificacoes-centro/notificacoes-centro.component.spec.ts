import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { NotificacoesCentroComponent } from './notificacoes-centro.component';
import { NotificacoesCentroService } from './notificacoes-centro.service';
import { ResponsiveService } from '../../../utils/responsive.service';
import { LoginService } from '../../compartilhado/login/login.service';
import { ETipoUsuario, Usuario } from '../../compartilhado/usuarios/usuario';

describe('NotificacoesCentroComponent', () => {
  let component: NotificacoesCentroComponent;
  let fixture: ComponentFixture<NotificacoesCentroComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificacoesCentroComponent],
      providers: [
        provideRouter([]),
        {
          provide: NotificacoesCentroService,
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
            usuarioAutenticado: signal<Usuario>({ id: 1, tipo: ETipoUsuario.CENTRO_LOTACAO } as Usuario),
          },
        },
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(NotificacoesCentroComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
