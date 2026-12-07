import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CButton } from '../button/button';

/**
 * `consumer`: Events, My Bookings, Create Event (the way in for organizers), cart, and login (or the account when logged in).
 * `organizer`: My Events, Venues and the account.
 * `admin`: only the account; the admin pages put their links in the sidebar.
 */
export type TNavbarVariant = 'consumer' | 'organizer' | 'admin';

@Component({
  selector: 'app-navbar',
  imports: [CButton, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CNavbar {
  readonly VVariant = input<TNavbarVariant>('consumer', { alias: 'variant' });
  /** In the consumer variant, a logged-in user gets My Account in place of Login/Register. */
  readonly VAuthenticated = input(false, { alias: 'authenticated' });
  readonly VLogin = output<void>({ alias: 'login' });
  readonly VCart = output<void>({ alias: 'cart' });
  readonly VAccount = output<void>({ alias: 'account' });
}
