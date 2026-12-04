import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { UsuarioService } from './usuario.service';
import { RequisicaoPaginada } from '../paginacao/requisicao-paginada';

describe('UsuarioService', () => {
  let service: UsuarioService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UsuarioService, provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(UsuarioService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should consultar usuarios paginados', () => {
    const paginacao = new RequisicaoPaginada();
    paginacao.sort = ['nome,asc'];

    service.consultar('ana', paginacao).subscribe();

    const req = httpMock.expectOne((request) =>
      request.method === 'GET'
      && request.url === 'http://localhost:9000/usuario/consultar'
      && request.params.get('termoBusca') === 'ana'
      && request.params.get('page') === '0'
      && request.params.get('size') === '5'
      && (request.params.getAll('sort') ?? []).includes('nome,asc')
    );

    req.flush({ content: [] });
  });

  it('should consultar usuario por id', () => {
    service.consultarPorId(5).subscribe();

    const req = httpMock.expectOne('http://localhost:9000/usuario/consultar/5');
    expect(req.request.method).toBe('GET');
    req.flush({});
  });

  it('should remover usuario por id', () => {
    service.remover(9).subscribe();

    const req = httpMock.expectOne('http://localhost:9000/usuario/remover/9');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
