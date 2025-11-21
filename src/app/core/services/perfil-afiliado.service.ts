import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UsuarioResponseDTO } from '../models/usuario.model';

@Injectable({
  providedIn: 'root'
})
export class PerfilAfiliadoService {
  private apiUrl = 'http://localhost:8081/api/usuarios';

  constructor(private http: HttpClient) {}

  // Obtener perfil del usuario autenticado
  getMiPerfil(): Observable<UsuarioResponseDTO> {
    return this.http.get<UsuarioResponseDTO>(`${this.apiUrl}/me`);
  }

  // Actualizar perfil 
  actualizarMiPerfil(payload: Partial<UsuarioResponseDTO>): Observable<UsuarioResponseDTO> {
    return this.http.put<UsuarioResponseDTO>(`${this.apiUrl}/me`, payload);
  }

  // Cambiar contraseña
  cambiarPassword(passwordActual: string, nuevaPassword: string): Observable<string> {
    return this.http.put(`${this.apiUrl}/me/password`, {
      passwordActual,
      nuevaPassword
    }, { responseType: 'text' }); // el backend devuelve String
  }

}
