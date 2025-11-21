import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';


import { AuthRoutingModule } from './auth-routing-module';
import { AuthComponent } from './auth';
import { LoginComponent } from './pages/login/login';
import { RegisterComponent } from './pages/register/register.component';
import { AtomicModule } from '../../atomic/atomic.module';
import { ForgotPasswordComponent } from './pages/forgot-password/forgot-password.component'
import { ResetPasswordComponent } from './pages/forgot-password/reset-password.component';

@NgModule({
  declarations: [
    AuthComponent,
    LoginComponent,
    RegisterComponent,
    ForgotPasswordComponent,   
    ResetPasswordComponent
    
  ],
  imports: [
    CommonModule,          
    FormsModule,           
    ReactiveFormsModule,   
    RouterModule,
    AuthRoutingModule,
    AtomicModule,
    
  ]
})
export class AuthModule { }

