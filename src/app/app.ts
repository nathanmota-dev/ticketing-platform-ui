import { ViewportScroller } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, NavigationStart, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { HlmToaster } from '@spartan-ng/helm/sonner';
import { CFooter } from './core/components/footer/footer';
import { CNavbar, TNavbarVariant } from './core/components/navbar/navbar';
import { CSidebar } from './core/components/sidebar/sidebar';
import {
  VAccountPath,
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
  imports: [CFooter, CNavbar, CSidebar, HlmToaster, RouterOutlet],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class CApp {
  private readonly VRouter = inject(Router);
  private readonly VAuth = inject(CAuthFacade);
  private readonly VScroller = inject(ViewportScroller);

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

  /** My Account has no area of its own: an admin or organizer keeps their navigation there, to find the way back. */
  private readonly VIsAccount = computed(() => FIsUnder(this.VUrl(), VAccountPath));

  /** An admin keeps the admin sidebar on the admin pages, on the organizer pages they also use and on My Account. */
  protected readonly VShowSidebar = computed(
    () =>
      !this.VIsOrganizerAuth() &&
      this.VAuth.VRoles().includes('admin') &&
      (FIsUnder(this.VUrl(), VAdminPrefix) ||
        FIsUnder(this.VUrl(), VOrganizerPrefix) ||
        this.VIsAccount()),
  );

  /** The sidebar pages get the admin navbar; the other organizer pages, and an organizer's account, the organizer one. */
  protected readonly VNavbarVariant = computed<TNavbarVariant>(() => {
    if (this.VShowSidebar()) {
      return 'admin';
    }
    const VIsOrganizerPage = this.VIsAccount()
      ? this.VAuth.VRoles().includes('organizer')
      : FIsUnder(this.VUrl(), VOrganizerPrefix) && !this.VIsOrganizerAuth();
    return VIsOrganizerPage ? 'organizer' : 'consumer';
  });

  constructor() {
    let VLastPath = FUrlPath(this.VRouter.url);
    let VLastNavId = 0;
    let VRestoredId: number | null = null;
    const VScrollPositions = new Map<number, [number, number]>();

    this.VRouter.events.pipe(takeUntilDestroyed()).subscribe((VEvent) => {
      if (VEvent instanceof NavigationStart) {
        VScrollPositions.set(VLastNavId, this.VScroller.getScrollPosition());
        VRestoredId = VEvent.restoredState?.navigationId ?? null;
        return;
      }
      if (VEvent instanceof NavigationEnd) {
        VLastNavId = VEvent.id;
        const VNextPath = FUrlPath(VEvent.urlAfterRedirects);
        if (VNextPath === VLastPath) {
          return;
        }
        VLastPath = VNextPath;
        const VPosition: [number, number] =
          VRestoredId !== null ? (VScrollPositions.get(VRestoredId) ?? [0, 0]) : [0, 0];
        this.VScroller.scrollToPosition(VPosition);
      }
    });
  }

  MOpenLogin(): void {
    void this.VRouter.navigateByUrl(VLoginPath);
  }

  MOpenAccount(): void {
    void this.VRouter.navigateByUrl(VAccountPath);
  }
}

function FUrlPath(VUrl: string): string {
  return VUrl.split(/[?#]/, 1)[0] || '/';
}
