import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CButton } from '../button/button';

@Component({
  selector: 'app-navbar',
  imports: [CButton, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CNavbar {
  readonly VLogin = output<void>({ alias: 'login' });
  readonly VCart = output<void>({ alias: 'cart' });
}
