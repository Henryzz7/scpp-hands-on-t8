import { signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { LoginService } from '../../compartilhado/login/login.service';
import { ETipoUsuario } from '../../compartilhado/usuarios/usuario';
import { NotificacoesProgramaService } from './notificacoes-programa.service';

describe('NotificacoesProgramaService', () => {
  let service: NotificacoesProgramaService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal({ id: 1, tipo: ETipoUsuario.POS_GRADUACAO }),
          },
        },
      ],
    });
    service = TestBed.inject(NotificacoesProgramaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
