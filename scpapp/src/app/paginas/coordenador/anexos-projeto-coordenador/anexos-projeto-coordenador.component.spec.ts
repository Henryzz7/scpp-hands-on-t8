import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { AnexosProjetoCoordenadorComponent } from './anexos-projeto-coordenador.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { PdfService } from '../../compartilhado/pdf/pdf.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { ResponsiveService } from '../../../utils/responsive.service';

describe('AnexosProjetoCoordenadorComponent', () => {
  let component: AnexosProjetoCoordenadorComponent;
  let fixture: ComponentFixture<AnexosProjetoCoordenadorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AnexosProjetoCoordenadorComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: '1' })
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
            consultarPorId: () => of({
              titulo: 'Projeto Teste',
              dataInicio: '2026-01-01',
              dataFim: '2026-12-31',
              arquivos: []
            })
          }
        },
        {
          provide: PdfService,
          useValue: {
            abrirPdfProjeto: () => of(void 0)
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AnexosProjetoCoordenadorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

