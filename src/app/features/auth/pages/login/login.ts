import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.Service';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent implements OnInit, OnDestroy {

  loginForm: FormGroup;
  loading = false;
  errorMsg = '';
  failedAttempts = 0;
  maxAttempts = 3;
  isBlocked = false;
  countdown = 0;
  private timer?: any;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  ngOnInit() {

    this.route.queryParams.subscribe(params => {
      if (params['expired']) {
        this.errorMsg = 'Tu sesión ha expirado. Por favor inicia sesión nuevamente.';
      }
    });

    const savedEmail = localStorage.getItem('savedEmail');
    if (savedEmail) {
      this.loginForm.patchValue({ email: savedEmail });
    }
  }

  get email() { return this.loginForm.get('email')!; }
  get password() { return this.loginForm.get('password')!; }

  onSubmit() {
    if (this.isBlocked || this.loginForm.invalid) return;

    this.loading = true;
    this.errorMsg = '';
    const credentials = this.loginForm.value;

    this.authService.login(credentials).subscribe({
      next: (res) => {
        this.loading = false;
        this.failedAttempts = 0;
        this.errorMsg = '';

        // se guarda el email
        localStorage.setItem('savedEmail', credentials.email);
        localStorage.setItem('userId', String(res.id));
        const rol = res.rol?.toUpperCase();

        if (rol === 'AFILIADO') {
          this.router.navigate(['/afiliado-dashboard']);
        } else {
          this.router.navigate(['/dashboard']);
        }
      },
      error: (err) => {
        this.loading = false;

        const status = err.status;
        const backendMsg = (err.message || '').toString();

        console.log('Error login:', status, backendMsg);

        // correo no existe     
        if (backendMsg === 'EMAIL_NOT_FOUND' || status === 404) {
          this.errorMsg = 'Correo electrónico no encontrado.';
          this.password.reset();
          return;
        }

        //contraseña incorrecta
        if (backendMsg === 'INVALID_PASSWORD' || status === 401) {
          this.failedAttempts++;

          const remaining = this.maxAttempts - this.failedAttempts;

          if (remaining > 0) {
            this.errorMsg = `Contraseña incorrecta. Intentos restantes: ${remaining}`;
          } else {
            this.startBlockCountdown();
          }

          this.password.reset();
          return;
        }

        //otros errores
        this.errorMsg = backendMsg || 'Error al iniciar sesión.';
        this.password.reset();
      }
    });
  }

  private startBlockCountdown() {
    this.isBlocked = true;
    this.countdown = 30;

    this.errorMsg = `Has superado el número máximo de intentos. Intenta nuevamente en ${this.countdown} segundos.`;

    this.timer = setInterval(() => {
      this.countdown--;

      if (this.countdown > 0) {
        this.errorMsg = `Has superado el número máximo de intentos. Intenta nuevamente en ${this.countdown} segundos.`;
      } else {
        clearInterval(this.timer);
        this.isBlocked = false;
        this.failedAttempts = 0;
        this.countdown = 0;
        this.errorMsg = '';
      }
    }, 1000);
  }

  goToRegister() {
    this.router.navigate(['/auth/register']);
  }

  onForgotPassword() {
    this.router.navigate(['/auth/forgot-password']);
  }

  ngOnDestroy() {
    if (this.timer) clearInterval(this.timer);
  }
}
