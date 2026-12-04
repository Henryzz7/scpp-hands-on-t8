import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { MenuMobileComponent } from './menu-mobile.component';
import { LoginService } from '../../../compartilhado/login/login.service';
import { ResponsiveService } from '../../../../utils/responsive.service';

describe('MenuMobileComponent', () => {
  let component: MenuMobileComponent;
  let fixture: ComponentFixture<MenuMobileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MenuMobileComponent],
      providers: [
        provideRouter([]),
        {
          provide: LoginService,
          useValue: {
            usuarioAutenticado: signal({ tipo: 'GESTOR' } as any),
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

    fixture = TestBed.createComponent(MenuMobileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
