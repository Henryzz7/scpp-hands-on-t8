import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { PagInicialCoordenadorComponent } from './pag-inicial-coordenador.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { ResponsiveService } from '../../../utils/responsive.service';

describe('PagInicialCoordenadorComponent', () => {
  let component: PagInicialCoordenadorComponent;
  let fixture: ComponentFixture<PagInicialCoordenadorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PagInicialCoordenadorComponent],
      providers: [
        provideRouter([]),
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal({ id: 1, nome: 'Coordenador Teste', tipo: 'COORDENADOR' } as any),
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
            consultarRascunhos: () => of([]),
            consultar: () => of([])
          }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PagInicialCoordenadorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
