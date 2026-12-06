import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CButton } from '../button/button';

/** `consumer`: Events, My Bookings, cart and login. `organizer`: My Events, Venues and the account. */
export type TNavbarVariant = 'consumer' | 'organizer';

@Component({
  selector: 'app-navbar',
  imports: [CButton, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CNavbar {
  readonly VVariant = input<TNavbarVariant>('consumer', { alias: 'variant' });
  readonly VLogin = output<void>({ alias: 'login' });
  readonly VCart = output<void>({ alias: 'cart' });
  readonly VAccount = output<void>({ alias: 'account' });
}
