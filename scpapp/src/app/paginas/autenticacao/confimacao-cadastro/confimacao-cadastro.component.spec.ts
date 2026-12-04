import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ConfimacaoCadastroComponent } from './confimacao-cadastro.component';

describe('ConfimacaoCadastroComponent', () => {
  let component: ConfimacaoCadastroComponent;
  let fixture: ComponentFixture<ConfimacaoCadastroComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfimacaoCadastroComponent],
      providers: [provideRouter([])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConfimacaoCadastroComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
