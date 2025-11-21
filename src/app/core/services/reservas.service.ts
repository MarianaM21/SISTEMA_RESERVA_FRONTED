import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ReservaDTO, ReservaResponseDTO } from '../models/reserva.model';

@Injectable({
  providedIn: 'root',
})
export class ReservasService {
  private apiUrl = 'http://localhost:8081/api/reservas';

  constructor(private http: HttpClient) {}

  // Crear reserva 
  crearReserva(data: ReservaDTO): Observable<ReservaResponseDTO> {
    return this.http.post<ReservaResponseDTO>(this.apiUrl, data);
  }

  // Obtener reservas del usuario
  getMisReservas(): Observable<ReservaResponseDTO[]> {
    return this.http.get<ReservaResponseDTO[]>(`${this.apiUrl}/mis-reservas`);
  }

  // Cancelar reserva
  cancelarReserva(id: number): Observable<{ mensaje?: string; error?: string }> {
    return this.http.delete<{ mensaje?: string; error?: string }>(
      `${this.apiUrl}/eliminar/${id}`
    );
  }

  //actualizar fecha
  actualizarReserva(
    id: number,
    body: { fecha: string; estado: string | undefined }
  ): Observable<ReservaResponseDTO> {
    return this.http.put<ReservaResponseDTO>(
      `${this.apiUrl}/actualizar/${id}`, 
      body
    );
  }
}

