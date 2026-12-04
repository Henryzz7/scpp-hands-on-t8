import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { NotificoesAlunoComponent } from './notificoes-aluno.component';
import { NotificoesAlunoService } from './notificoes-aluno.service';
import { ResponsiveService } from '../../../utils/responsive.service';
import { LoginService } from '../../compartilhado/login/login.service';
import { ETipoUsuario, Usuario } from '../../compartilhado/usuarios/usuario';

describe('NotificoesAlunoComponent', () => {
  let component: NotificoesAlunoComponent;
  let fixture: ComponentFixture<NotificoesAlunoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificoesAlunoComponent],
      providers: [
        provideRouter([]),
        {
          provide: NotificoesAlunoService,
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
            usuarioAutenticado: signal<Usuario>({ id: 1, tipo: ETipoUsuario.COLABORADOR } as Usuario),
          },
        },
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(NotificoesAlunoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
