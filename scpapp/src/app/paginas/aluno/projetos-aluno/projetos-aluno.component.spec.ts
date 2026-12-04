import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { ProjetosAlunoComponent } from './projetos-aluno.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { ResponsiveService } from '../../../utils/responsive.service';
import { ProjetosAlunoService } from './projetos-aluno.service';

describe('ProjetosAlunoComponent', () => {
  let component: ProjetosAlunoComponent;
  let fixture: ComponentFixture<ProjetosAlunoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjetosAlunoComponent],
      providers: [
        provideRouter([]),
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal({ id: 1, tipo: 'COLABORADOR' } as any),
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
          provide: ProjetosAlunoService,
          useValue: {
            consultarProjetos: () => of({ content: [], page: { totalElements: 0 } })
          }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProjetosAlunoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
