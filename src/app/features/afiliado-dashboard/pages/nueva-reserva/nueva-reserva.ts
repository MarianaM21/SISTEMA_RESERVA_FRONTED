import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EspaciosService } from '../../../../core/services/espacios.service';
import { ReservasService } from '../../../../core/services/reservas.service';
import { Espacio } from '../../../../core/models/espacio.model';
import { ReservaDTO, ReservaResponseDTO } from '../../../../core/models/reserva.model';

@Component({
  selector: 'app-nueva-reserva',
  standalone: false,
  templateUrl: './nueva-reserva.html',
  styleUrls: ['./nueva-reserva.scss'],
})
export class NuevaReservaComponent implements OnInit {
  recursoId: number | null = null;
  recurso: Espacio | null = null;

  form!: FormGroup;
  loading = false;
  saving = false;
  error: string | null = null;
  successMsg: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private espaciosService: EspaciosService,
    private reservasService: ReservasService
  ) {}

  ngOnInit(): void {
    const idFromQuery = this.route.snapshot.queryParamMap.get('recursoId');
    this.recursoId = idFromQuery ? +idFromQuery : null;

    this.buildForm();

    if (this.recursoId) {
      this.cargarRecurso(this.recursoId);
    }
  }

  buildForm(): void {
    this.form = this.fb.group({
      fecha: ['', Validators.required],
      hora: ['', Validators.required],
    });
  }

  cargarRecurso(id: number): void {
    this.loading = true;
    this.error = null;

    this.espaciosService.buscarPorId(id).subscribe({
      next: (esp) => {
        this.recurso = esp;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error cargando recurso para reserva', err);
        this.error = 'No se pudo cargar el recurso seleccionado.';
        this.loading = false;
      },
    });
  }

  cancelar(): void {
    //listado de recursos 
    this.router.navigate(['/afiliado-dashboard/recursos']);
  }

  onSubmit(): void {
    if (this.form.invalid || !this.recursoId) {
      this.error = 'Completa la fecha y hora antes de continuar.';
      return;
    }

    this.error = null;
    this.successMsg = null;
    this.saving = true;

    const { fecha, hora } = this.form.value;
    const fechaHoraIso = `${fecha}T${hora}:00`; // Ej: "2025-11-22T03:21:00"
    const usuarioIdRaw = localStorage.getItem('usuarioId');
    const usuarioId = usuarioIdRaw ? +usuarioIdRaw : null;

    if (!usuarioId) {
      this.saving = false;
      this.error = 'No se pudo identificar al usuario. Inicia sesión nuevamente.';
      return;
    }

    const payload: ReservaDTO = {
      id_reserva: null as any,     
      usuarioId: usuarioId,
      espacioId: this.recursoId,
      fecha: fechaHoraIso as any, 
      estado: 'PENDIENTE',
    };

    this.reservasService.crearReserva(payload).subscribe({
      next: (res: ReservaResponseDTO) => {
        this.saving = false;

        this.successMsg = res.mensaje || 'Reserva creada correctamente.';
        this.router.navigate(
          ['/afiliado-dashboard/confirmacion-reserva'],
          { state: { reserva: res } }
        );
      },
      error: (err) => {
        console.error('Error al crear reserva', err);
        this.saving = false;
        this.error =
          err.error?.mensaje ||
          err.error?.error ||
          'No se pudo crear la reserva. Intenta nuevamente.';
      },
    });
  }
}
