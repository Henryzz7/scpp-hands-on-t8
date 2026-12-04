import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { NotificacoesCentroService } from './notificacoes-centro.service';
import { LoginService } from '../../compartilhado/login/login.service';
import { ETipoUsuario } from '../../compartilhado/usuarios/usuario';

describe('NotificacoesCentroService', () => {
  let service: NotificacoesCentroService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal({ id: 1, tipo: ETipoUsuario.CENTRO_LOTACAO }),
          },
        },
      ],
    });
    service = TestBed.inject(NotificacoesCentroService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
