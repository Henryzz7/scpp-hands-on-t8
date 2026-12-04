import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { MeusProjetosCoodenadorComponent } from './meus-projetos-coodenador.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { PdfService } from '../../compartilhado/pdf/pdf.service';
import { ProjetoService } from '../../compartilhado/projetos/projeto.service';
import { UsuarioService } from '../../compartilhado/usuarios/usuario.service';
import { ResponsiveService } from '../../../utils/responsive.service';

describe('MeusProjetosCoodenadorComponent', () => {
  let component: MeusProjetosCoodenadorComponent;
  let fixture: ComponentFixture<MeusProjetosCoodenadorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MeusProjetosCoodenadorComponent],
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
            consultar: () => of([])
          }
        },
        {
          provide: PdfService,
          useValue: {
            abrirPdfProjeto: () => of(void 0)
          }
        },
        {
          provide: UsuarioService,
          useValue: {
            consultarPorId: () => of({ nome: 'Usuario Teste' } as any)
          }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MeusProjetosCoodenadorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
