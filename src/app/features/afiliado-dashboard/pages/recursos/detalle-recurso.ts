import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EspaciosService } from '../../../../core/services/espacios.service';
import { Espacio } from '../../../../core/models/espacio.model';

@Component({
  selector: 'app-detalle-recurso',
  standalone: false,
  templateUrl: './detalle-recurso.html',
  styleUrls: ['./detalle-recurso.scss'],
})
export class DetalleRecursoComponent implements OnInit {
  espacio: Espacio | null = null;
  loading = false;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private espaciosService: EspaciosService
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = idParam ? +idParam : null;

    if (!id) {
      this.error = 'Recurso no encontrado.';
      return;
    }

    this.cargarDetalle(id);
  }

  cargarDetalle(id: number): void {
    this.loading = true;
    this.error = null;

    this.espaciosService.buscarPorId(id).subscribe({
      next: (esp) => {
        this.espacio = esp;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error cargando detalle de recurso', err);
        this.error = 'No se pudo cargar el detalle del recurso.';
        this.loading = false;
      },
    });
  }

  normalizeEstado(estado: string | undefined): string {
    if (!estado) return 'Desconocido';
    const e = estado.trim().toLowerCase();

    if (e.includes('dispon')) return 'Disponible';
    if (e.includes('ocup') || e.includes('activo')) return 'Ocupado';
    if (e.includes('reserv')) return 'Reservado';
    if (e.includes('cancel')) return 'Cancelado';

    return estado;
  }

  /*caracteristicas*/
  getCaracteristicasArray(): string[] {
    if (!this.espacio?.caracteristicas) return [];
    return this.espacio.caracteristicas
      .split(',')
      .map((c) => c.trim())
      .filter((c) => !!c);
  }

  /*no se puede reservar */
  estaBloqueado(): boolean {
    const est = this.normalizeEstado(this.espacio?.estado);
    return est === 'Ocupado' || est === 'Reservado';
  }

  goBack(): void {
    this.router.navigate(['/afiliado-dashboard/recursos']);
  }

  irANuevaReserva(): void {
    if (!this.espacio?.id) return;

    if (this.estaBloqueado()) {
      alert('Este recurso ya está ocupado o reservado. No se puede reservar.');
      return;
    }

    this.router.navigate(['/afiliado-dashboard/reservar'], {
      queryParams: { recursoId: this.espacio.id },
    });
  }
}
