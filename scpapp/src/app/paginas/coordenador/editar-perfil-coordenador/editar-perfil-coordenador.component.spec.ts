import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { EditarPerfilCoordenadorComponent } from './editar-perfil-coordenador.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { ResponsiveService } from '../../../utils/responsive.service';

describe('EditarPerfilCoordenadorComponent', () => {
  let component: EditarPerfilCoordenadorComponent;
  let fixture: ComponentFixture<EditarPerfilCoordenadorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditarPerfilCoordenadorComponent],
      providers: [
        provideRouter([]),
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal({
              id: 1,
              nome: 'Coordenador Teste',
              email: 'coordenador@teste.com',
              tipo: 'COORDENADOR'
            } as any),
            logout: jasmine.createSpy('logout'),
          }
        },
        {
          provide: UsuarioService,
          useValue: {
            consultar: () => of({ content: [] }),
            consultarPorId: () => of({
              id: 1,
              nome: 'Coordenador Teste',
              email: 'coordenador@teste.com',
              tipo: 'COORDENADOR',
              status: 'ATIVO',
              centroLotacao: 'Centro Teste',
              titulacaoMaxima: { nivelTitulo: 'DOUTORADO' }
            } as any),
            atualizar: () => of({} as any)
          }
        },
        {
          provide: ResponsiveService,
          useValue: {
            isMobile: signal(false)
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(EditarPerfilCoordenadorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

