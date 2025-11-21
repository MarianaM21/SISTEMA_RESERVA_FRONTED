import { Directive, Input, TemplateRef, ViewContainerRef } from '@angular/core';
import { AuthService } from '../services/auth.Service';

@Directive({
  selector: '[appHasRole]',
  standalone: false
})
export class HasRoleDirective {
  private currentRole: string | null = null;

  constructor(
    private tpl: TemplateRef<any>,
    private vcr: ViewContainerRef,
    private auth: AuthService
  ) {}

  @Input() set appHasRole(requiredRole: string) {
    this.vcr.clear();
    this.currentRole = this.auth.getRol();

    if (this.currentRole && this.currentRole.toUpperCase() === requiredRole.toUpperCase()) {
      this.vcr.createEmbeddedView(this.tpl);
    }
  }
}
