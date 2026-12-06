import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

/** One link of the sidebar. `exact` highlights it only on its own path, not on the pages under it. */
export interface ISidebarItem {
  label: string;
  path: string;
  exact?: boolean;
}

/** A group of links, with an optional heading above it. */
export interface ISidebarSection {
  label?: string;
  items: ISidebarItem[];
}

/**
 * Side navigation of an area with many pages (the admin area). On a narrow screen it becomes a row of links above
 * the content that scrolls sideways.
 */
@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CSidebar {
  readonly VSections = input.required<ISidebarSection[]>({ alias: 'sections' });
  readonly VAriaLabel = input('Sections', { alias: 'ariaLabel' });
}
