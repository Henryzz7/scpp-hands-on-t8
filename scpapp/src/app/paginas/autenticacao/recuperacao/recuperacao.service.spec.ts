import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { RecuperacaoService } from './recuperacao.service';

describe('RecuperacaoService', () => {
  let service: RecuperacaoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(RecuperacaoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
