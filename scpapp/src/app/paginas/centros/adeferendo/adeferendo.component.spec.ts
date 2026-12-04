import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdeferendoComponent } from './adeferendo.component';

describe('AdeferendoComponent', () => {
  let component: AdeferendoComponent;
  let fixture: ComponentFixture<AdeferendoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdeferendoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdeferendoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
