import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../../../core/services/auth.Service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: false,
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {

  registerForm: FormGroup;
  errorMessage = '';
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {

    this.registerForm = this.fb.group({
      nombre: ['', Validators.required],

      email: ['', [
        Validators.required,
        Validators.email,
        Validators.pattern(/^[a-zA-Z0-9._%+-]+@gmail\.com$/)  
      ]],

      password: ['', [
        Validators.required,
        Validators.minLength(6)
      ]],

      rol: ['USER', Validators.required]
    });

  }

  ngOnInit(): void {
    this.registerForm.reset({
      nombre: '',
      email: '',
      password: '',
      rol: 'USER'
    });
  }

  get f() { return this.registerForm.controls; }

  register() {
    if (this.registerForm.invalid) {
      this.errorMessage = 'Por favor completa todos los campos correctamente.';
      return;
    }

    const email = this.registerForm.value.email.toLowerCase();
    if (!email.endsWith('@gmail.com')) {
      this.errorMessage = 'El correo debe ser @gmail.com';
      return;
    }

    const nombre = this.registerForm.value.nombre;
    const password = this.registerForm.value.password;

    const userData = {
      nombre,
      email,
      password,
      rol: 'USER'   
    };

    this.authService.register(userData).subscribe({
      next: () => {
        this.errorMessage = '';
        this.successMessage = '¡Registro exitoso! Serás redirigido al inicio de sesión...';

        this.registerForm.reset({
          nombre: '',
          email: '',
          password: '',
          rol: 'USER'
        });
        setTimeout(() => {
          this.router.navigate(['/auth/login']);
        }, 3000);
      },

      error: (err) => {
        this.successMessage = '';
        this.errorMessage = err || 'Error durante el registro.';
      }
    });
  }

  goToLogin() {
    this.router.navigate(['/auth/login']);
  }

}
