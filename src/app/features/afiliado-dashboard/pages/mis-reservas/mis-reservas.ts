import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ReservasService } from '../../../../core/services/reservas.service';
import { ReservaResponseDTO } from '../../../../core/models/reserva.model';

@Component({
  selector: 'app-mis-reservas',
  standalone: false,
  templateUrl: './mis-reservas.html',
  styleUrls: ['./mis-reservas.scss'],
})
export class MisReservasComponent implements OnInit {
  reservas: ReservaResponseDTO[] = [];
  loading = false;
  error: string | null = null;

  
  filtroEstado: 'TODAS' | 'CANCELADA' = 'TODAS';
  vista: 'ACTIVAS' | 'PASADAS' = 'ACTIVAS';

  searchTerm = '';
  cancellingId: number | null = null;
  message: string | null = null;

  // edición
  editingReserva: ReservaResponseDTO | null = null;
  editFecha = '';
  savingEdit = false;
  editError: string | null = null;

  constructor(
    private reservasService: ReservasService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cargarMisReservas();
  }


  irAlDashboard(): void {
    this.router.navigate(['/afiliado-dashboard']);
  }

  cargarMisReservas(): void {
    this.loading = true;
    this.error = null;

    this.reservasService.getMisReservas().subscribe({
      next: (data) => {
        this.reservas = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error cargando mis reservas', err);
        this.error = 'No se pudieron cargar tus reservas.';
        this.loading = false;
      },
    });
  }

  onEstadoChange(estado: 'TODAS' | 'CANCELADA') {
    this.filtroEstado = estado;
  }

  onVistaChange(vista: 'ACTIVAS' | 'PASADAS') {
    this.vista = vista;
  }

  onSearch(term: string): void {
    this.searchTerm = term.toLowerCase().trim();
  }

  normalizeEstado(estado: string | undefined): string {
    if (!estado) return 'Desconocido';
    const e = estado.trim().toLowerCase();

    if (e.includes('pend')) return 'Reservado';
    if (e.includes('conf')) return 'Confirmada';
    if (e.includes('cancel')) return 'Cancelada';

    return estado;
  }
  getEstadoVisual(r: ReservaResponseDTO): string {
    const base = this.normalizeEstado(r.estado);
    if (!r.fecha) return base;

    const fechaReserva = new Date(r.fecha as any);
    const ahora = new Date();

    // se cambia a  finalizada
    if (fechaReserva.getTime() < ahora.getTime() && base !== 'Cancelada') {
      return 'Finalizada';
    }

    return base;
  }


  get reservasFiltradas(): ReservaResponseDTO[] {
    const ahora = new Date(); 

    return this.reservas
      //usa fecha+hora con activas 
      .filter((r) => {
        if (!r.fecha) return false;

        const fechaReserva = new Date(r.fecha as any);
        const estadoVisual = this.getEstadoVisual(r); 

        if (this.vista === 'ACTIVAS') {
          // reservas activas
          return (
            fechaReserva.getTime() >= ahora.getTime() &&
            estadoVisual !== 'Cancelada'
          );
        } else {
          // reservas pasadas
          return (
            fechaReserva.getTime() < ahora.getTime() ||
            estadoVisual === 'Cancelada'
          );
        }
      })
      // Filtro de todas cancelada
      .filter((r) => {
        if (this.filtroEstado === 'TODAS') return true;

        const estadoVisual = this.getEstadoVisual(r);
        if (this.filtroEstado === 'CANCELADA') {
          return estadoVisual === 'Cancelada';
        }

        return true;
      })
      // buscar por nombre
      .filter((r) => {
        if (!this.searchTerm) return true;
        const texto = `${r.nombreEspacio || ''} ${r.estado || ''} ${
          r.fecha || ''
        }`.toLowerCase();
        return texto.includes(this.searchTerm);
      });
  }

  /**  ancelar solo si faltan 5h */
  puedeCancelar(r: ReservaResponseDTO): boolean {
    if (!r.fecha) return false;
    const fechaReserva = new Date(r.fecha as any);
    const limite = new Date(Date.now() + 5 * 60 * 60 * 1000);

    return (
      fechaReserva.getTime() > limite.getTime() &&
      this.normalizeEstado(r.estado) !== 'Cancelada'
    );
  }

  cancelarReserva(r: ReservaResponseDTO): void {
    if (!r.id) return;
    if (!this.puedeCancelar(r)) {
      this.message =
        'Solo puedes cancelar una reserva con al menos 5 horas de anticipación.';
      setTimeout(() => (this.message = null), 3000);
      return;
    }

    const confirmado = confirm(
      `¿Seguro que deseas cancelar la reserva de "${r.nombreEspacio}"?`
    );
    if (!confirmado) return;

    this.cancellingId = r.id;
    this.message = null;

    this.reservasService.cancelarReserva(r.id).subscribe({
      next: (res) => {
        this.cancellingId = null;

        if (res.error) {
          this.message = res.error;
        } else {
          this.message = res.mensaje || 'Reserva cancelada correctamente.';
          this.reservas = this.reservas.filter((x) => x.id !== r.id);
        }

        setTimeout(() => (this.message = null), 3000);
      },
      error: (err) => {
        this.cancellingId = null;
        console.error('Error al cancelar reserva', err);
        this.message =
          err.error?.error || err.message || 'No se pudo cancelar la reserva.';
        setTimeout(() => (this.message = null), 3000);
      },
    });
  }

  /** modificiacion de cancelar 5 horas antes */
  puedeModificar(r: ReservaResponseDTO): boolean {
    if (!r.fecha) return false;
    const fechaReserva = new Date(r.fecha as any);
    const limite = new Date(Date.now() + 5 * 60 * 60 * 1000);

    return (
      fechaReserva.getTime() > limite.getTime() &&
      this.normalizeEstado(r.estado) !== 'Cancelada'
    );
  }

  modificarReserva(r: ReservaResponseDTO): void {
    if (!this.puedeModificar(r)) return;

    this.editingReserva = r;
    this.editError = null;

    if (r.fecha) {
      const d = new Date(r.fecha as any);
      const pad = (n: number) => n.toString().padStart(2, '0');
      this.editFecha =
        `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
        `T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    } else {
      this.editFecha = '';
    }
  }

  cancelarEdicion(): void {
    this.editingReserva = null;
    this.editFecha = '';
    this.editError = null;
  }

  guardarCambioFecha(): void {
    if (!this.editingReserva || !this.editFecha) return;

    const nuevaFecha = new Date(this.editFecha);
    const limite = new Date(Date.now() + 5 * 60 * 60 * 1000);

    // Validación de 5 horas antes
    if (nuevaFecha.getTime() <= limite.getTime()) {
      this.editError =
        'Solo puedes cambiar a una fecha con al menos 5 horas de anticipación.';
      return;
    }

    this.savingEdit = true;
    this.editError = null;

    const id = this.editingReserva.id!;
    const body = {
      fecha: this.editFecha,
      estado: this.editingReserva.estado,
    };

    this.reservasService.actualizarReserva(id, body).subscribe({
      next: (res) => {
        // se actializa la fecha que devuelva el backend
        this.reservas = this.reservas.map((x) =>
          x.id === res.id ? { ...x, fecha: res.fecha } : x
        );

        this.message = '✔ Reserva actualizada correctamente.';
        setTimeout(() => (this.message = null), 3000);

        this.savingEdit = false;
        this.cancelarEdicion();
      },
      error: (err) => {
        console.error('Error al actualizar reserva', err);
        this.editError =
          err.error?.mensaje ||
          err.error?.error ||
          err.message ||
          'No se pudo actualizar la reserva.';
        this.savingEdit = false;
      },
    });
  }
}
