import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink, UrlTree } from '@angular/router';

/**
 * The arrow and "Back" link at the top left of a page, above its title. The visible text is always "Back", so it
 * fits any page; `ariaLabel` tells screen readers where it goes ("Back to Users").
 */
@Component({
  selector: 'app-back-link',
  imports: [RouterLink],
  templateUrl: './back-link.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CBackLink {
  readonly VLink = input.required<string | UrlTree>({ alias: 'link' });
  readonly VAriaLabel = input<string | null>(null, { alias: 'ariaLabel' });
}
