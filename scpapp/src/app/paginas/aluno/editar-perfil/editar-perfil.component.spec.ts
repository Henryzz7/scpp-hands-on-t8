import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { EditarPerfilComponent } from './editar-perfil.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import {
  EDeficiencia,
  ENacionalidade,
  ERelacaoUfacUsuario,
  EStatus,
  ETipoUsuario,
  EVinculo,
  Usuario,
} from '../../compartilhado/usuarios/usuario';
import { ResponsiveService } from '../../../utils/responsive.service';

describe('EditarPerfilComponent', () => {
  let component: EditarPerfilComponent;
  let fixture: ComponentFixture<EditarPerfilComponent>;

  beforeEach(async () => {
    const usuarioMock: Usuario = {
      id: 1,
      nome: 'Usuário Teste',
      email: 'usuario@teste.com',
      tipo: ETipoUsuario.COLABORADOR,
      status: EStatus.ATIVO,
      dataNascimento: '2000-01-01',
      nacionalidade: ENacionalidade.BRASILEIRO,
      relacaoUfac: ERelacaoUfacUsuario.INTERNO,
      deficiencia: EDeficiencia.PESSOA_SEM_DEFICIENCIA,
      descricaoDeficiencia: '',
      vinculo: EVinculo.DISCENTE,
      brasileiro: { cpf: '12345678901' },
      estrangeiro: null,
      matricula: null,
      titulacaoMaxima: null,
    };

    await TestBed.configureTestingModule({
      imports: [EditarPerfilComponent],
      providers: [
        provideRouter([]),
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal<Usuario>(usuarioMock),
            logout: () => {},
          },
        },
        {
          provide: UsuarioService,
          useValue: {
            consultar: () => of({ content: [] }),
            consultarPorId: () => of(usuarioMock),
            atualizar: () => of(null),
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

    fixture = TestBed.createComponent(EditarPerfilComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
