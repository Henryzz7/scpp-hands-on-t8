import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PerfilCentroComponent } from './perfil-centro.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { ResponsiveService } from '../../../utils/responsive.service';

describe('PerfilCentroComponent', () => {
  let component: PerfilCentroComponent;
  let fixture: ComponentFixture<PerfilCentroComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PerfilCentroComponent],
      providers: [
        provideRouter([]),
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal({ id: 1, tipo: 'CENTRO_LOTACAO' } as any),
            logout: jasmine.createSpy('logout'),
          }
        },
        {
          provide: ResponsiveService,
          useValue: {
            isMobile: signal(false)
          }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PerfilCentroComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
