import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Espacio } from '../models/espacio.model';

@Injectable({
  providedIn: 'root',
})
export class EspaciosService {
  private apiUrl = 'http://localhost:8081/api/espacios';

  constructor(private http: HttpClient) {}

  //listar
  listar(): Observable<Espacio[]> {
    return this.http.get<Espacio[]>(`${this.apiUrl}/listar`);
  }

  //{id}
  buscarPorId(id: number): Observable<Espacio> {
    return this.http.get<Espacio>(`${this.apiUrl}/${id}`);
  }
}
