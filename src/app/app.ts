import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { CFooter } from './core/components/footer/footer';
import { CNavbar, TNavbarVariant } from './core/components/navbar/navbar';
import { CSidebar } from './core/components/sidebar/sidebar';
import {
  FLandingPathFor,
  VLoginPath,
  VOrganizerLoginPath,
  VOrganizerPrefix,
  VOrganizerRegisterPath,
} from './core/guards/auth-redirect';
import { VAdminNavigation } from './core/navigation/admin-navigation';
import { CAuthFacade } from './core/services/auth-facade';
import { FIsUnder } from './core/utils/url-utils';

const VAdminPrefix = '/admin';

@Component({
  imports: [CFooter, CNavbar, CSidebar, RouterOutlet],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class CApp {
  private readonly VRouter = inject(Router);
  private readonly VAuth = inject(CAuthFacade);

  protected readonly VIsAuthenticated = this.VAuth.VIsAuthenticated;
  protected readonly VAdminNavigation = VAdminNavigation;

  private readonly VUrl = toSignal(
    this.VRouter.events.pipe(
      filter((VEvent) => VEvent instanceof NavigationEnd),
      map((VEvent) => VEvent.urlAfterRedirects),
    ),
    { initialValue: '/' },
  );

  /** The organizer login and register: for visitors, so with the consumer navbar, and with no footer. */
  protected readonly VIsOrganizerAuth = computed(
    () =>
      FIsUnder(this.VUrl(), VOrganizerLoginPath) || FIsUnder(this.VUrl(), VOrganizerRegisterPath),
  );

  /** An admin keeps the admin sidebar on the admin pages and on the organizer pages they also use. */
  protected readonly VShowSidebar = computed(
    () =>
      !this.VIsOrganizerAuth() &&
      this.VAuth.VRoles().includes('admin') &&
      (FIsUnder(this.VUrl(), VAdminPrefix) || FIsUnder(this.VUrl(), VOrganizerPrefix)),
  );

  /** The sidebar pages get the admin navbar, the other organizer pages the organizer one. */
  protected readonly VNavbarVariant = computed<TNavbarVariant>(() => {
    if (this.VShowSidebar()) {
      return 'admin';
    }
    return FIsUnder(this.VUrl(), VOrganizerPrefix) && !this.VIsOrganizerAuth()
      ? 'organizer'
      : 'consumer';
  });

  MOpenLogin(): void {
    void this.VRouter.navigateByUrl(VLoginPath);
  }

  /** The first page of the user's role: the admin area, the organizer events or home. */
  MOpenAccount(): void {
    void this.VRouter.navigateByUrl(FLandingPathFor(this.VAuth.VRoles()));
  }
}
