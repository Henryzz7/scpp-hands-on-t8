import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { NotificoesAlunoService } from './notificoes-aluno.service';
import { LoginService } from '../../compartilhado/login/login.service';
import { ETipoUsuario } from '../../compartilhado/usuarios/usuario';

describe('NotificoesAlunoService', () => {
  let service: NotificoesAlunoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal({ id: 1, tipo: ETipoUsuario.COLABORADOR }),
          },
        },
      ],
    });
    service = TestBed.inject(NotificoesAlunoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
