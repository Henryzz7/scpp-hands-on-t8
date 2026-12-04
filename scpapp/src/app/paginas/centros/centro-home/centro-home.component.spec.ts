import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { CentroHomeComponent } from './centro-home.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { ResponsiveService } from '../../../utils/responsive.service';
import { EStatusProjeto } from '../../compartilhado/projetos/projetos';

describe('CentroHomeComponent', () => {
  let component: CentroHomeComponent;
  let fixture: ComponentFixture<CentroHomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CentroHomeComponent],
      providers: [
        provideRouter([]),
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal({ id: 1, nome: 'Centro Teste', tipo: 'CENTRO_LOTACAO' } as any),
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
            consultar: () => of([
              {
                id: 1,
                centroLotacao: 'Centro Teste',
                status: EStatusProjeto.AGUARDANDO_VALIDACAO_CONSELHO
              }
            ] as any)
          }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CentroHomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
