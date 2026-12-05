import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { CFooter } from './core/components/footer/footer';
import { CNavbar } from './core/components/navbar/navbar';
import { VLoginPath } from './core/guards/auth-redirect';

@Component({
  imports: [CFooter, CNavbar, RouterOutlet],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class CApp {
  private readonly VRouter = inject(Router);

  MOpenLogin(): void {
    void this.VRouter.navigateByUrl(VLoginPath);
  }
}
