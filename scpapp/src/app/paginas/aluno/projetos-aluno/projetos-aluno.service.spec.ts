import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';

import { ProjetosAlunoService } from './projetos-aluno.service';
import { LoginService } from '../../compartilhado/login/login.service';

describe('ProjetosAlunoService', () => {
  let service: ProjetosAlunoService;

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
    service = TestBed.inject(ProjetosAlunoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
