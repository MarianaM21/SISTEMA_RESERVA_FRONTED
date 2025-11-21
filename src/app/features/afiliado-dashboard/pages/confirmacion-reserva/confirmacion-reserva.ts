import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ReservaResponseDTO } from '../../../../core/models/reserva.model';

@Component({
  selector: 'app-confirmacion-reserva',
  standalone: false,
  templateUrl: './confirmacion-reserva.html',
  styleUrls: ['./confirmacion-reserva.scss'],
})
export class ConfirmacionReservaComponent implements OnInit {
  reserva: ReservaResponseDTO | null = null;

  constructor(private router: Router) {}

  ngOnInit(): void {
    const navState = history.state as { reserva?: ReservaResponseDTO };

    if (navState && navState.reserva) {
      this.reserva = navState.reserva;
    } else {
      this.router.navigate(['/afiliado-dashboard/mis-reservas']);
    }
  }

  irAMisReservas(): void {
    this.router.navigate(['/afiliado-dashboard/mis-reservas']);
  }

  irAlInicio(): void {
    this.router.navigate(['/afiliado-dashboard']);
  }
}
