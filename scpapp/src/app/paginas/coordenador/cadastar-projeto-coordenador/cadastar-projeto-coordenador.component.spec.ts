import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { CadastarProjetoCoordenadorComponent } from './cadastar-projeto-coordenador.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { ResponsiveService } from '../../../utils/responsive.service';

describe('CadastarProjetoCoordenadorComponent', () => {
  let component: CadastarProjetoCoordenadorComponent;
  let fixture: ComponentFixture<CadastarProjetoCoordenadorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CadastarProjetoCoordenadorComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: convertToParamMap({})
            }
          }
        },
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal({ id: 1, tipo: 'COORDENADOR' } as any),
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
          provide: ProjetoService,
          useValue: {
            consultarPorId: () => of({}),
            salvarRascunho: () => of(1),
            montarPayloadCadastro: () => ({}),
            atualizar: () => of({}),
            salvar: () => of({})
          }
        },
        {
          provide: UsuarioService,
          useValue: {
            consultar: () => of({ content: [] }),
            consultarPorId: () => of({ nome: 'Usuario Teste' } as any),
            consultarPorIdPublico: () => of({ id: 2, nome: 'Usuario Teste' } as any)
          }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CadastarProjetoCoordenadorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
