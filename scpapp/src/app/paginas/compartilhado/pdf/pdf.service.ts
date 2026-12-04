import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, mapTo, tap } from 'rxjs';
import { environment } from '../../../../env/enviroment';

@Injectable({
  providedIn: 'root',
})
export class PdfService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.API_URL}/pdf`;

  gerarPdfProjeto(id: number): Observable<Blob> {
    const url = `${this.apiUrl}/projetos/${id}`;
    return this.http.get(url, { responseType: 'blob' });
  }

  abrirPdfProjeto(id: number): Observable<void> {
    return this.gerarPdfProjeto(id).pipe(
      tap((arquivo) => {
        const url = URL.createObjectURL(arquivo);
        window.open(url, '_blank', 'noopener');
        window.setTimeout(() => URL.revokeObjectURL(url), 15_000);
      }),
      mapTo(void 0)
    );
  }
}

