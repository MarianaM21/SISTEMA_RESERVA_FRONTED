import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.Service';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const authUrlsToSkip = [
      '/auth/login',
      '/auth/register',
      '/auth/recuperar-contraseña',
      '/auth/restaurar-contraseña',
      '/auth/refresh'
    ];

    const isAuthRequest = authUrlsToSkip.some(url => req.url.includes(url));
    let modReq = req;
    const token = this.auth.getToken();
    if (token && !isAuthRequest) {
      modReq = req.clone({
        setHeaders: { Authorization: `Bearer ${token}` }
      });
    }

    return next.handle(modReq).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 403) {
          alert('No tienes permisos para realizar esta acción.');
          return throwError(() => error);
        }

        //token inválido 
        if (error.status === 401) {
          if (isAuthRequest) {
            return throwError(() => error);
          }

          const refreshToken = localStorage.getItem('refreshToken');
          if (!refreshToken) {
            // No hay refreshToken se cierra sesion
            this.auth.logout();
            this.router.navigate(['/auth/login'], { queryParams: { expired: true } });
            return throwError(() => error);
          }
          return this.auth.refreshToken().pipe(
            switchMap(() => {
              const newToken = this.auth.getToken();
              const cloneReq = req.clone({
                setHeaders: { Authorization: `Bearer ${newToken}` }
              });
              return next.handle(cloneReq);
            }),
            catchError((errRefresh) => {
              // Si el refresh también falla se cierra sesion
              this.auth.logout();
              this.router.navigate(['/auth/login'], { queryParams: { expired: true } });
              return throwError(() => errRefresh);
            })
          );
        }

        // Otros errores
        return throwError(() => error);
      })
    );
  }
}

