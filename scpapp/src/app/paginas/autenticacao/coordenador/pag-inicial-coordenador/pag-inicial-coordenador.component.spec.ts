import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PagInicialCoordenadorComponent } from './pag-inicial-coordenador.component';

describe('PagInicialCoordenadorComponent', () => {
  let component: PagInicialCoordenadorComponent;
  let fixture: ComponentFixture<PagInicialCoordenadorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PagInicialCoordenadorComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PagInicialCoordenadorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
