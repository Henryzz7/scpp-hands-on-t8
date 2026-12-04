import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { GestorHistoricoProjetosComponent } from './gestor-historico-projetos.component';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { LoginService } from '../../compartilhado/login/login.service';
import { ResponsiveService } from '../../../utils/responsive.service';

describe('GestorHistoricoProjetosComponent', () => {
  let component: GestorHistoricoProjetosComponent;
  let fixture: ComponentFixture<GestorHistoricoProjetosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GestorHistoricoProjetosComponent],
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
          provide: ActivatedRoute,
          useValue: {
            queryParamMap: of(convertToParamMap({}))
          }
        },
        {
          provide: ProjetoService,
          useValue: {
            consultar: () => of([])
          }
        },
        {
          provide: UsuarioService,
          useValue: {
            consultarPorId: () => of({ nome: 'Coordenador Teste' } as any)
          }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GestorHistoricoProjetosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
