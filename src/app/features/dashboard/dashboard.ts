import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.Service';
import { UserActivityService } from '../../core/services/user-activity.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  standalone: false,
  styleUrls: ['./dashboard.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {

  userRole: string | null = null;
  showToast: boolean = false;
  toastMessage: string = '';

  private tokenCheckInterval: any;

  constructor(
    private auth: AuthService,
    private router: Router,
    private userActivity: UserActivityService
  ) {}

  ngOnInit() {
    // Guardar rol del usuario
    this.userRole = this.auth.getRol();
    this.userActivity.onLogout.subscribe(data => {
      if (data.inactivity) return; // alerta ya se mostró desde el servicio
      this.showToastMessage(data.message);
    });

    this.userActivity.startMonitoring();
    this.tokenCheckInterval = setInterval(() => {
      if (this.auth.isTokenExpired()) {
        this.auth.logout();
        clearInterval(this.tokenCheckInterval);
        this.userActivity.stopMonitoring();
        this.router.navigate(['/auth/login'], { queryParams: { expired: true } });
      }
    }, 5000);
  }

  private showToastMessage(message: string) {
    this.toastMessage = message;
    this.showToast = true;
  }

  closeToast() {
    this.showToast = false;
  }

  logout(): void {
    this.userActivity.logout('Has cerrado sesión manualmente.');
    clearInterval(this.tokenCheckInterval);
    this.userActivity.stopMonitoring();
    this.router.navigate(['/auth/login']);
  }

  ngOnDestroy(): void {
    clearInterval(this.tokenCheckInterval);
    this.userActivity.stopMonitoring();
  }
}
