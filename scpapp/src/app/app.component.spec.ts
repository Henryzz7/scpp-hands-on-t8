import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AppComponent } from './app.component';
import { LoginService } from './paginas/compartilhado/login/login.service';
import { NotificoesAlunoService } from './paginas/aluno/notificoes-aluno/notificoes-aluno.service';
import { NotificacoesCoordenadorService } from './paginas/coordenador/notificacoes-coordenador/notificacoes-coordenador.service';
import { NotificacoesCentroService } from './paginas/centros/notificacoes-centro/notificacoes-centro.service';
import { NotificacoesGestorService } from './paginas/gestor/notificacoes-gestor/notificacoes-gestor.service';
import { ETipoUsuario, Usuario } from './paginas/compartilhado/usuarios/usuario';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter([]),
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal<Usuario>({ id: 1, tipo: ETipoUsuario.COLABORADOR } as Usuario),
          },
        },
        {
          provide: NotificoesAlunoService,
          useValue: {
            carregarPendentes: () => {},
            conectar: () => {},
            desconectar: () => {},
          },
        },
        {
          provide: NotificacoesCoordenadorService,
          useValue: {
            carregarPendentes: () => {},
            conectar: () => {},
            desconectar: () => {},
          },
        },
        {
          provide: NotificacoesCentroService,
          useValue: {
            carregarPendentes: () => {},
            conectar: () => {},
            desconectar: () => {},
          },
        },
        {
          provide: NotificacoesGestorService,
          useValue: {
            carregarPendentes: () => {},
            conectar: () => {},
            desconectar: () => {},
          },
        },
      ]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });
});
