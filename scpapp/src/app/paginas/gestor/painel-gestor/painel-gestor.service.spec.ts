import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { PainelGestorService } from './painel-gestor.service';
import { Usuario } from '../../compartilhado/usuarios/usuario';

describe('PainelGestorService', () => {
  let service: PainelGestorService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PainelGestorService, provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(PainelGestorService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should consultar pendentes', () => {
    service.consultarPendentes().subscribe();

    const req = httpMock.expectOne('http://localhost:9000/cadastro/pendentes');
    expect(req.request.method).toBe('GET');
    req.flush({ content: [] });
  });

  it('should aprovar usuario', () => {
    service.aprovarUsuario({ id: 1 } as unknown as Usuario).subscribe();

    const req = httpMock.expectOne('http://localhost:9000/cadastro/aprovar/1');
    expect(req.request.method).toBe('PUT');
    req.flush(null);
  });

  it('should reprovar usuario', () => {
    service.reprovarUsuario({ id: 2 } as unknown as Usuario, 'Dados inválidos').subscribe();

    const req = httpMock.expectOne('http://localhost:9000/cadastro/reprovar/2');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ motivo: 'Dados inválidos' });
    req.flush(null);
  });

  it('should reprovar usuario sem motivo', () => {
    service.reprovarUsuario({ id: 2 } as unknown as Usuario).subscribe();

    const req = httpMock.expectOne('http://localhost:9000/cadastro/reprovar/2');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toBeNull();
    req.flush(null);
  });
});
