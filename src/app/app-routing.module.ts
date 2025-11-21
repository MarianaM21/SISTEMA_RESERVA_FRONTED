import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';

const routes: Routes = [
  {
    path: 'dashboard',
    loadChildren: () =>
      import('./features/dashboard/dashboard-module').then(
        (m) => m.DashboardModule
      ),
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['USER'] },          
  },
  {
    path: 'afiliado-dashboard',
    loadChildren: () =>
      import('./features/afiliado-dashboard/afiliado-dashboard-module').then(
        (m) => m.AfiliadoDashboardModule
      ),
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['AFILIADO'] },      
  },

  {
    path: 'auth',
    loadChildren: () =>
      import('./features/auth/auth-module').then((m) => m.AuthModule),
  },

  { path: '', pathMatch: 'full', redirectTo: 'auth/login' },
  { path: '**', redirectTo: 'auth/login' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}



