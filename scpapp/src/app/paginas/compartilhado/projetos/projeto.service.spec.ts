import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { ProjetoService } from './projeto.service';
import { EStatusProjeto } from './projetos';

describe('ProjetoService', () => {
  let service: ProjetoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProjetoService, provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(ProjetoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should consultar projetos with termoBusca', () => {
    service.consultar('web').subscribe();

    const req = httpMock.expectOne((request) =>
      request.method === 'GET'
      && request.url === 'http://localhost:9000/projetos/consultar'
      && request.params.get('termoBusca') === 'web'
    );

    req.flush([]);
  });

  it('should consultar projeto por id', () => {
    service.consultarPorId(10).subscribe();

    const req = httpMock.expectOne('http://localhost:9000/projetos/10');
    expect(req.request.method).toBe('GET');
    req.flush({});
  });

  it('should avaliar projeto', () => {
    service.avaliar(7, EStatusProjeto.APROVADO, 'ok').subscribe();

    const req = httpMock.expectOne((request) =>
      request.method === 'PATCH'
      && request.url === 'http://localhost:9000/projetos/7/avaliar'
      && request.params.get('status') === EStatusProjeto.APROVADO
      && request.params.get('feedback') === 'ok'
    );

    req.flush(null);
  });
});
