import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';

import { GestorAnexarComponent } from './gestor-anexar.component';
import { LoginService } from '../../compartilhado/login/login.service';
import { ResponsiveService } from '../../../utils/responsive.service';

describe('GestorAnexarComponent', () => {
  let component: GestorAnexarComponent;
  let fixture: ComponentFixture<GestorAnexarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GestorAnexarComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: '10' })
            }
          }
        },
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
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GestorAnexarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
