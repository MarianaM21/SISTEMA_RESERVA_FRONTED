import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { AfiliadoDashboardRoutingModule } from './afiliado-dashboard-routing-module';
import { AfiliadoDashboardComponent } from './afiliado-dashboard';

import { MisReservasComponent } from './pages/mis-reservas/mis-reservas';
import { PerfilAfiliadoComponent } from './pages/perfil-afiliado/perfil-afiliado';
import { ReportesAfiliadoComponent } from './pages/reportes-afiliado/reportes-afiliado';
import { RecursosComponent } from './pages/recursos/recursos';
import { NuevaReservaComponent } from './pages/nueva-reserva/nueva-reserva';
import { DetalleRecursoComponent } from './pages/recursos/detalle-recurso';
import { ConfirmacionReservaComponent } from './pages/confirmacion-reserva/confirmacion-reserva';

//ng2-charts
import { BaseChartDirective, provideCharts, withDefaultRegisterables } from 'ng2-charts';

@NgModule({
  declarations: [
    AfiliadoDashboardComponent,
    MisReservasComponent,
    PerfilAfiliadoComponent,
    ReportesAfiliadoComponent,
    RecursosComponent,
    NuevaReservaComponent,
    DetalleRecursoComponent,
    ConfirmacionReservaComponent,
  ],
  imports: [
    CommonModule,
    AfiliadoDashboardRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    BaseChartDirective,
  ],
  providers: [
    DatePipe,
    provideCharts(withDefaultRegisterables()),
  ],
})
export class AfiliadoDashboardModule {}
