import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { HomeAlunoComponent } from './home-aluno.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { ResponsiveService } from '../../../utils/responsive.service';
import { ETipoUsuario, Usuario } from '../../compartilhado/usuarios/usuario';

describe('HomeAlunoComponent', () => {
  let component: HomeAlunoComponent;
  let fixture: ComponentFixture<HomeAlunoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeAlunoComponent],
      providers: [
        provideRouter([]),
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal<Usuario>({ id: 1, nome: 'Aluno Teste', tipo: ETipoUsuario.COLABORADOR } as Usuario),
          },
        },
        {
          provide: ResponsiveService,
          useValue: {
            isMobile: signal(false),
            isTablet: signal(false),
          },
        },
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeAlunoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
