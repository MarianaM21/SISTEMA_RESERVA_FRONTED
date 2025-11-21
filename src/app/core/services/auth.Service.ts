import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';

interface AuthResponse {
  id: number;
  nombre: string;
  email: string;
  token: string;
  rol: string;
  refreshToken: string;
  mensaje: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {

  private baseUrl = 'http://localhost:8081/auth';

  constructor(private http: HttpClient) {}

  // login
  login(credentials: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/login`, credentials).pipe(
      tap((res: AuthResponse) => {

        // guarda los token
        localStorage.setItem('token', res.token);
        localStorage.setItem('rol', res.rol);
        localStorage.setItem('refreshToken', res.refreshToken);
        localStorage.setItem('usuarioId', String(res.id));//  Guardar ID del usuario

        // Datos del usuario para UI
        localStorage.setItem('userNombre', res.nombre);
        localStorage.setItem('userEmail', res.email);
      }),
      catchError(err => this.handleError(err))
    );
  }

  // registro 
  register(userData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/register`, userData)
      .pipe(catchError(err => this.handleError(err)));
  }

  // logout
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('rol');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('usuarioId');  //limpiar también el id de usuario
    localStorage.removeItem('userNombre');
    localStorage.removeItem('userEmail');
  }

  getToken() {
    return localStorage.getItem('token');
  }

  getRol(): string | null {
    return localStorage.getItem('rol');
  }

  getUsuarioId(): number | null {
    const raw = localStorage.getItem('usuarioId');
    return raw ? +raw : null;
  }

  getUserNombre(): string | null {
    return localStorage.getItem('userNombre');
  }

  getUserEmail(): string | null {
    return localStorage.getItem('userEmail');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  isTokenExpired(): boolean {
    const token = this.getToken();
    if (!token) return true;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const exp = payload.exp * 1000;
      return Date.now() > exp;
    } catch {
      return true;
    }
  }

  refreshToken(): Observable<any> {
    const refreshToken = localStorage.getItem('refreshToken');

    return this.http.post(`${this.baseUrl}/refresh`, { refreshToken }).pipe(
      tap((res: any) => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('refreshToken', res.refreshToken);
      }),
      catchError(err => this.handleError(err))
    );
  }

  forgotPassword(email: string) {
    return this.http.post(`${this.baseUrl}/recuperar-contraseña`, { email })
      .pipe(catchError(err => this.handleError(err)));
  }

  resetPassword(token: string, newPassword: string) {
    return this.http.post(`${this.baseUrl}/restaurar-contraseña`, {
      token,
      newPassword,
      confirmPassword: newPassword
    }).pipe(
      catchError(err => this.handleError(err))
    );
  }

  // manejo de error global
  private handleError(error: HttpErrorResponse) {
    let backendMsg = '';

    if (typeof error?.error === 'string') {
      backendMsg = error.error;
    }
    else if (error?.error) {
      backendMsg =
        (error.error as any).message ||
        (error.error as any).mensaje ||
        (error.error as any).error ||
        '';
    }

    const mensaje = backendMsg || error.message || 'Error desconocido';

    return throwError(() => ({
      status: error.status,
      message: mensaje
    }));
  }
}

