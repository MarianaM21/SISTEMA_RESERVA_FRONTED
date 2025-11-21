import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AfiliadoDashboardComponent } from './afiliado-dashboard';
import { MisReservasComponent } from './pages/mis-reservas/mis-reservas';
import { PerfilAfiliadoComponent } from './pages/perfil-afiliado/perfil-afiliado';
import { ReportesAfiliadoComponent } from './pages/reportes-afiliado/reportes-afiliado';
import { RecursosComponent } from './pages/recursos/recursos';
import { NuevaReservaComponent } from './pages/nueva-reserva/nueva-reserva';
import { DetalleRecursoComponent } from './pages/recursos/detalle-recurso';
import { ConfirmacionReservaComponent } from './pages/confirmacion-reserva/confirmacion-reserva';


const routes: Routes = [
  { path: '', component: AfiliadoDashboardComponent },
  { path: 'perfil', component: PerfilAfiliadoComponent },
  { path: 'reportes', component: ReportesAfiliadoComponent },

  { path: 'recursos', component: RecursosComponent },
  { path: 'recursos/:id', component: DetalleRecursoComponent }, 
  { path: 'reservar', component: NuevaReservaComponent },
  { path: 'reservar/:id', component: NuevaReservaComponent },
 { path: 'confirmacion-reserva', component: ConfirmacionReservaComponent },
 { path: 'mis-reservas', component: MisReservasComponent },

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AfiliadoDashboardRoutingModule {}
