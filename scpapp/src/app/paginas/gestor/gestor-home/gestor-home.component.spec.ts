import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { GestorHomeComponent } from './gestor-home.component';
import { PainelGestorService } from '../painel-gestor/painel-gestor.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { LoginService } from '../../compartilhado/login/login.service';
import { ResponsiveService } from '../../../utils/responsive.service';

describe('GestorHomeComponent', () => {
  let component: GestorHomeComponent;
  let fixture: ComponentFixture<GestorHomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GestorHomeComponent],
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
          provide: PainelGestorService,
          useValue: {
            consultarPendentes: () => of({ content: [], page: { size: 0, number: 0, totalElements: 0, totalPages: 0 } })
          }
        },
        {
          provide: ProjetoService,
          useValue: {
            consultar: () => of([])
          }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GestorHomeComponent);
    component = fixture.componentInstance;
    spyOn(component, 'renderizarGraficos');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
