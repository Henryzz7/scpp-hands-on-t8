import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { NotificacoesCoordenadorService } from './notificacoes-coordenador.service';
import { LoginService } from '../../compartilhado/login/login.service';
import { ETipoUsuario } from '../../compartilhado/usuarios/usuario';

describe('NotificacoesCoordenadorService', () => {
  let service: NotificacoesCoordenadorService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal({ id: 1, tipo: ETipoUsuario.COORDENADOR }),
          },
        },
      ],
    });
    service = TestBed.inject(NotificacoesCoordenadorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
