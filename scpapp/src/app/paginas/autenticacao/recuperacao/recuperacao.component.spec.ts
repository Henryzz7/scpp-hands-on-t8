import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { RecuperacaoComponent } from './recuperacao.component';
import { RecuperacaoService } from './recuperacao.service';

describe('RecuperacaoComponent', () => {
  let component: RecuperacaoComponent;
  let fixture: ComponentFixture<RecuperacaoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecuperacaoComponent],
      providers: [
        provideRouter([]),
        {
          provide: RecuperacaoService,
          useValue: {
            enviarToken: () => of(null),
          },
        },
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(RecuperacaoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
