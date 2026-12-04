import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';

import { PerfilAlunoService } from './perfil-aluno.service';
import { LoginService } from '../../compartilhado/login/login.service';

describe('PerfilAlunoService', () => {
  let service: PerfilAlunoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal({ id: 1 } as any)
          }
        }
      ]
    });
    service = TestBed.inject(PerfilAlunoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
