import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.Service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {

  constructor(private auth: AuthService, private router: Router) {}

  canActivate(): boolean {
    const token = this.auth.getToken();

    // No existe token
    if (!token) {
      this.router.navigate(['/auth/login']);
      return false;
    }

    // Token existe pero expirado
    if (this.isTokenExpired(token)) {
      this.auth.logout();
      this.router.navigate(['/auth/login'], {
        queryParams: { expired: true }
      });
      return false;
    }

    return true;
  }

  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expMs = payload.exp * 1000;

      return Date.now() > expMs;
    } catch (error) {
      return true;
    }
  }
}
