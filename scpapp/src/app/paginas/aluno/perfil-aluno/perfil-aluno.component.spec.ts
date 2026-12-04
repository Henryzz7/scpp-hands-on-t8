import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { PerfilAlunoComponent } from './perfil-aluno.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { ResponsiveService } from '../../../utils/responsive.service';
import { PerfilAlunoService } from './perfil-aluno.service';

describe('PerfilAlunoComponent', () => {
  let component: PerfilAlunoComponent;
  let fixture: ComponentFixture<PerfilAlunoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PerfilAlunoComponent],
      providers: [
        provideRouter([]),
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal({
              id: 1,
              idPublico: 'abc-123',
              tipo: 'COLABORADOR'
            } as any),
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
          provide: PerfilAlunoService,
          useValue: {
            consultarInfo: () => of({ id: 1, nome: 'Aluno Teste', idPublico: 'abc-123' } as any)
          }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PerfilAlunoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
