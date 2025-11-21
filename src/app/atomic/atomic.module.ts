import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router'; 

// Angular Material
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

// Lucide Icons
import { LucideAngularModule, icons } from 'lucide-angular';

// Componentes atómicos
import { ButtonComponent } from './atoms/button/button';
import { LabelComponent } from './atoms/label/label';
import { IconComponent } from './atoms/icon/icon';
import { InputComponent } from './atoms/input/input';
import { FormFieldComponent } from './molecules/form-field/form-field';
import { AuthTemplateComponent } from './templates/auth-template/auth-template';
import { LoginFormComponent } from './organisms/login-form/login-form';

@NgModule({
  declarations: [
    ButtonComponent,
    LabelComponent,
    InputComponent,
    IconComponent,
    FormFieldComponent,
    AuthTemplateComponent,
    LoginFormComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    LucideAngularModule.pick(icons),
  ],
  exports: [

    ButtonComponent,
    LabelComponent,
    InputComponent,
    IconComponent,
    FormFieldComponent,
    AuthTemplateComponent,
    LoginFormComponent,
  ],
})
export class AtomicModule {}
