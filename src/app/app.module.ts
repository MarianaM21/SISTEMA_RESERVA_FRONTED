import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HTTP_INTERCEPTORS } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { App } from './app';
import { CoreModule } from './core/core-module';
import { SharedModule } from './shared/shared-module';
import { AtomicModule } from './atomic/atomic.module';


import { MatIconModule } from '@angular/material/icon';
import { LucideAngularModule, icons } from 'lucide-angular';

import { JwtInterceptor } from './core/interceptors/jwt.interceptor';
import { HttpClientModule } from '@angular/common/http';



@NgModule({
  declarations: [
    App,
   
  ],
  imports: [
    BrowserModule,
    MatIconModule,
    LucideAngularModule.pick(icons),
    AppRoutingModule,
    CoreModule,
    SharedModule,
    AtomicModule,
    HttpClientModule,

  ],
  providers: [
    provideBrowserGlobalErrorListeners(),

    {
      provide: HTTP_INTERCEPTORS,
      useClass: JwtInterceptor,
      multi: true
    }
  ],
  bootstrap: [App]
})
export class AppModule { }
