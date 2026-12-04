import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { of } from 'rxjs';

import { GestorRelatoriosComponent } from './gestor-relatorios.component';
import { PdfService } from '../../compartilhado/pdf/pdf.service';
import { LoginService } from '../../compartilhado/login/login.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { ResponsiveService } from '../../../utils/responsive.service';

describe('GestorRelatoriosComponent', () => {
  let component: GestorRelatoriosComponent;
  let fixture: ComponentFixture<GestorRelatoriosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GestorRelatoriosComponent],
      providers: [
        provideRouter([]),
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal({ tipo: 'GESTOR' } as any),
          },
        },
        {
          provide: ResponsiveService,
          useValue: { isMobile: () => false },
        },
        {
          provide: ProjetoService,
          useValue: {
            consultar: () => of([]),
          },
        },
        {
          provide: UsuarioService,
          useValue: {
            consultarPorId: () => of({ nome: 'Coordenador' }),
          },
        },
        {
          provide: PdfService,
          useValue: {
            abrirPdfProjeto: () => of(void 0),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GestorRelatoriosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

