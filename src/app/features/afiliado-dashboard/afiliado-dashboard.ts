import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.Service';
import { EspaciosService } from '../../core/services/espacios.service';
import { ReservasService } from '../../core/services/reservas.service';
import { Espacio } from '../../core/models/espacio.model';
import { ReservaResponseDTO } from '../../core/models/reserva.model';

interface ReservaDashboard {
  nombre: string;
  fecha: Date | null;
  estado: string;  
}

@Component({
  selector: 'app-afiliado-dashboard',
  standalone: false,
  templateUrl: './afiliado-dashboard.html',
  styleUrls: ['./afiliado-dashboard.scss'],
})
export class AfiliadoDashboardComponent implements OnInit {

  today = new Date();

  nombre = '';
  rol = '';
  iniciales = '';

  cargandoRecursos = false;
  errorRecursos = '';

  totalRecursos = 0;
  escritoriosTotales = 0;
  escritoriosDisponibles = 0;
  salasTotales = 0;
  salasOcupadas = 0;

  cargandoReservas = false;
  errorReservas = '';
  reservasProximas: ReservaDashboard[] = [];

  constructor(
    private router: Router,
    private authService: AuthService,
    private espaciosService: EspaciosService,
    private reservasService: ReservasService
  ) {}

  ngOnInit(): void {
    this.nombre = this.authService.getUserNombre() || 'Afiliado';
    this.rol = this.authService.getRol() || 'AFILIADO';
    this.calcularIniciales();

    this.cargarEstadoRecursos();
    this.cargarReservasProximas();
  }

  private calcularIniciales(): void {
    if (!this.nombre) {
      this.iniciales = 'AF';
      return;
    }

    this.iniciales = this.nombre
      .split(' ')
      .filter(p => p.length > 0)
      .slice(0, 2)
      .map(p => p[0].toUpperCase())
      .join('');
  }

  // recursos del backend
  private cargarEstadoRecursos(): void {
    this.cargandoRecursos = true;
    this.errorRecursos = '';

    this.espaciosService.listar().subscribe({
      next: (espacios: Espacio[]) => {
        const activos = espacios.filter(
          e => (e.estado || '').toLowerCase() !== 'cancelado'
        );

        this.totalRecursos = activos.length;

        const escritorios = activos.filter(e =>
          (e.tipo || '').toLowerCase() === 'escritorio' ||
          (e.nombre || '').toLowerCase().includes('escritorio')
        );

        const salas = activos.filter(e => !escritorios.includes(e));

        this.escritoriosTotales = escritorios.length;
        this.salasTotales = salas.length;

        this.escritoriosDisponibles = escritorios.filter(
          e => (e.estado || '').toLowerCase() === 'disponible'
        ).length;

        this.salasOcupadas = salas.filter(
          e => (e.estado || '').toLowerCase() === 'ocupado' ||
               (e.estado || '').toLowerCase() === 'ocupada'
        ).length;

        this.cargandoRecursos = false;
      },
      error: () => {
        this.errorRecursos = 'Error cargando los recursos.';
        this.cargandoRecursos = false;
      }
    });
  }

 
  //reservas proximas
  private cargarReservasProximas(): void {
    this.cargandoReservas = true;
    this.errorReservas = '';

    this.reservasService.getMisReservas().subscribe({
      next: (reservas: ReservaResponseDTO[]) => {
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);

        const mapeadas: ReservaDashboard[] = reservas.map((r: any) => {
          const fechaStr: string =
            r.fecha ||
            r.fechaReserva ||
            r.fechaInicio ||
            '';

          const fecha = fechaStr ? new Date(fechaStr) : null;

          const nombre =
            r.nombreEspacio ||
            r.espacioNombre ||
            r.espacio?.nombre ||
            'Recurso';

          const estado = r.estado || 'PENDIENTE';

          return { nombre, fecha, estado };
        });

        this.reservasProximas = mapeadas
          .filter(r => !r.fecha || r.fecha >= hoy)
          .sort((a, b) => {
            const fa = a.fecha ? a.fecha.getTime() : 0;
            const fb = b.fecha ? b.fecha.getTime() : 0;
            return fa - fb;
          })
          .slice(0, 2);

        this.cargandoReservas = false;
      },
      error: (err) => {
        console.error('Error cargando reservas próximas', err);
        this.errorReservas = 'No se pudieron cargar las reservas recientes.';
        this.cargandoReservas = false;
      }
    });
  }

  //estado por fecha
  getTextoEstado(r: ReservaDashboard): string {
    if ((r.estado || '').toUpperCase() === 'CANCELADA') {
      return 'CANCELADA';
    }

    if (!r.fecha) {
      return (r.estado || 'PENDIENTE').toUpperCase();
    }

    const ahora = new Date();
    const fecha = r.fecha;
    if (fecha.getTime() > ahora.getTime()) {
      return 'PENDIENTE';
    }

    const mismoDia = fecha.toDateString() === ahora.toDateString();
    if (mismoDia) {
      return 'ACTIVA';
    }
    return 'FINALIZADA';
  }

  getClaseEstado(r: ReservaDashboard): string {
    const texto = this.getTextoEstado(r);

    switch (texto) {
      case 'ACTIVA':
        return 'status-active';
      case 'FINALIZADA':
        return 'status-finished';
      case 'CANCELADA':
        return 'status-cancelled';
      default: // pendiente
        return 'status-pending';
    }
  }
  // navegacion
  goTo(destino: string) {
    switch (destino) {
      case 'recursos':
        this.router.navigate(['/afiliado-dashboard/recursos']);
        break;
      case 'reservar':
        this.router.navigate(['/afiliado-dashboard/nueva-reserva']);
        break;
      case 'reportes':
        this.router.navigate(['/afiliado-dashboard/reportes']);
        break;
      case 'mis-reservas':
        this.router.navigate(['/afiliado-dashboard/mis-reservas']);
        break;
      case 'perfil':
        this.router.navigate(['/afiliado-dashboard/perfil']);
        break;
      default:
        break;
    }
  }

}

