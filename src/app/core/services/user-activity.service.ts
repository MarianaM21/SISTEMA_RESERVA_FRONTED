import { Injectable, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.Service';

@Injectable({ providedIn: 'root' })
export class UserActivityService {

  public onLogout: EventEmitter<{ inactivity: boolean; message: string }> = new EventEmitter();

  private inactivityTimeout: any;
  private readonly INACTIVITY_LIMIT = 1 * 60 * 1000; // 1 minuto 
  private isActive = false;

  constructor(private auth: AuthService, private router: Router) {}

  startMonitoring() {
    if (this.isActive) return;
    this.isActive = true;

    this.resetTimer();

    ['mousemove', 'keydown', 'scroll', 'click'].forEach(evt =>
      window.addEventListener(evt, this.resetTimerListener)
    );
  }

  stopMonitoring() {
    this.isActive = false;
    clearTimeout(this.inactivityTimeout);
    ['mousemove', 'keydown', 'scroll', 'click'].forEach(evt =>
      window.removeEventListener(evt, this.resetTimerListener)
    );
  }

  private resetTimerListener = () => this.resetTimer();

  private resetTimer() {
    clearTimeout(this.inactivityTimeout);
    this.inactivityTimeout = setTimeout(() => this.inactivityLogout(), this.INACTIVITY_LIMIT);
  }

  private inactivityLogout() {
    // alerta por inactividad
    alert('Tu sesión ha expirado por inactividad.');
    this.auth.logout();
    this.onLogout.emit({ inactivity: true, message: 'Sesión expirada por inactividad' });
    this.router.navigate(['/auth/login']);
  }

  logout(message: string) {
    // Logout manual
    this.auth.logout();
    this.onLogout.emit({ inactivity: false, message });
    this.router.navigate(['/auth/login']);
  }
}
