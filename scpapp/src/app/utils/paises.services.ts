import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PaisesService {
  private http = inject(HttpClient);

  private apiUrl = 'https://restcountries.com/v3.1/all?fields=name,translations';

  obterPaises(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl).pipe(
      map(paises => {
        return paises.map(pais => {
          const nomePt = pais.translations?.por?.common || pais.name.common;
          return { nome: nomePt };
        }).sort((a, b) => a.nome.localeCompare(b.nome)); 
      })
    );
  }
}