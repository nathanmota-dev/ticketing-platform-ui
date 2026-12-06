import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { CFooter } from './core/components/footer/footer';
import { CNavbar, TNavbarVariant } from './core/components/navbar/navbar';
import { VHomePath, VLoginPath } from './core/guards/auth-redirect';
import { CAuthFacade } from './core/services/auth-facade';

const VOrganizerPrefix = '/organizer';

@Component({
  imports: [CFooter, CNavbar, RouterOutlet],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class CApp {
  private readonly VRouter = inject(Router);
  private readonly VAuth = inject(CAuthFacade);

  protected readonly VIsAuthenticated = this.VAuth.VIsAuthenticated;

  /** The organizer pages get the organizer navbar. */
  protected readonly VNavbarVariant = toSignal(
    this.VRouter.events.pipe(
      filter((VEvent) => VEvent instanceof NavigationEnd),
      map((VEvent) => FNavbarVariantFor(VEvent.urlAfterRedirects)),
    ),
    { initialValue: 'consumer' as TNavbarVariant },
  );

  MOpenLogin(): void {
    void this.VRouter.navigateByUrl(VLoginPath);
  }

  MOpenAccount(): void {
    void this.VRouter.navigateByUrl(VHomePath);
  }
}

function FNavbarVariantFor(VUrl: string): TNavbarVariant {
  return VUrl === VOrganizerPrefix || VUrl.startsWith(VOrganizerPrefix + '/')
    ? 'organizer'
    : 'consumer';
}
