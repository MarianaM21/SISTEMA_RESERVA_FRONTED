import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.Service';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {

  constructor(private auth: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {

    // Token expirado
    if (this.auth.isTokenExpired()) {
      this.auth.logout();
      this.router.navigate(['/auth/login'], {
        queryParams: { expired: true },
      });
      return false;
    }

    // Usuario no logueado
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/auth/login']);
      return false;
    }

    const expectedRoles = route.data['roles'] as string[];
    const userRole = this.auth.getRol();

    //no hay rol guardado
    if (!userRole) {
      this.auth.logout();
      this.router.navigate(['/auth/login']);
      return false;
    }

    // Si el rol no está en la lista esperada
    if (!expectedRoles.includes(userRole)) {
      alert('No tienes permisos para acceder aquí.');

      // Redirección según rol 
      if (userRole === 'AFILIADO') {
        this.router.navigate(['/afiliado-dashboard']);
      } else if (userRole === 'USER') {
        this.router.navigate(['/dashboard']);
      } else {
        this.router.navigate(['/auth/login']);
      }

      return false;
    }

    return true;
  }
}

