import { Component, OnInit } from '@angular/core';
import { PerfilAfiliadoService } from '../../../../core/services/perfil-afiliado.service';
import { UsuarioResponseDTO } from '../../../../core/models/usuario.model';
import { AuthService } from '../../../../core/services/auth.Service'; 
import { Router } from '@angular/router';

@Component({
  selector: 'app-perfil-afiliado',
  standalone: false,
  templateUrl: './perfil-afiliado.html',
  styleUrls: ['./perfil-afiliado.scss'],
})
export class PerfilAfiliadoComponent implements OnInit {

  perfil: UsuarioResponseDTO | null = null;
  cargando = false;
  error = '';
  mensaje = '';

  notificaciones = {
    recordatorios: true,
    resumenSemanal: false,
    cambiosReserva: true
  };
constructor(
  private perfilService: PerfilAfiliadoService,
  private authService: AuthService,
  private router: Router
) {}


  ngOnInit(): void {
    this.cargarPerfil();
  }

  private cargarPerfil(): void {
    this.cargando = true;
    this.error = '';
    this.mensaje = '';

    this.perfilService.getMiPerfil().subscribe({
      next: (data) => {
        this.perfil = data;
        this.cargando = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'No se pudo cargar tu perfil';
        this.cargando = false;
      }
    });
  }

  guardarPerfil(): void {
    if (!this.perfil) return;
    this.error = '';
    this.mensaje = '';

    const payload: Partial<UsuarioResponseDTO> = {
      nombre: this.perfil.nombre,
      email: this.perfil.email,
      telefono: this.perfil.telefono
    };

    this.perfilService.actualizarMiPerfil(payload).subscribe({
      next: (resp) => {
        this.perfil = resp;
        this.mensaje = 'Perfil actualizado correctamente';
        setTimeout(() => this.mensaje = '', 2500);
      },
      error: (err) => {
        console.error(err);
        this.error = 'No se pudo actualizar el perfil';
      }
    });
  }

  cambiarPassword(): void {
    const actual = prompt('Ingresa tu contraseña actual');
    if (!actual) return;

    const nueva = prompt('Ingresa la nueva contraseña');
    if (!nueva) return;

    this.error = '';
    this.mensaje = '';

    this.perfilService.cambiarPassword(actual, nueva).subscribe({
      next: (resp) => {
        this.mensaje = resp || 'Contraseña actualizada correctamente';
        setTimeout(() => this.mensaje = '', 2500);
      },
      error: (err) => {
        console.error(err);
        this.error = err?.error || 'No se pudo cambiar la contraseña';
      }
    });
  }

 cerrarSesion(): void {
  this.authService.logout();
  this.router.navigate(['/login']);
}


  // las iniiciales del avatar
  get iniciales(): string {
    if (!this.perfil?.nombre) return 'AF';
    return this.perfil.nombre
      .split(' ')
      .filter(p => p.length > 0)
      .slice(0, 2)
      .map(p => p[0].toUpperCase())
      .join('');
  }
}
