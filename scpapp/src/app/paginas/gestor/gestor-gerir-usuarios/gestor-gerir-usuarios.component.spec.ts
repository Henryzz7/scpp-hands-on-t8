import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { GestorGerirUsuariosComponent } from './gestor-gerir-usuarios.component';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { ConfirmacaoService } from '../../compartilhado/modal-confirmacao/confirmacao.service';
import { LoginService } from '../../compartilhado/login/login.service';
import { ResponsiveService } from '../../../utils/responsive.service';

describe('GestorGerirUsuariosComponent', () => {
  let component: GestorGerirUsuariosComponent;
  let fixture: ComponentFixture<GestorGerirUsuariosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GestorGerirUsuariosComponent],
      providers: [
        provideRouter([]),
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal({ id: 1, tipo: 'GESTOR' } as any),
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
          provide: UsuarioService,
          useValue: {
            consultar: () => of({ content: [] }),
            remover: () => of(void 0)
          }
        },
        {
          provide: ConfirmacaoService,
          useValue: {
            confirmar: () => Promise.resolve(true)
          }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GestorGerirUsuariosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
