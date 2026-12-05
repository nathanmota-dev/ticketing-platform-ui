import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CButton } from '../button/button';
import { CCard } from './card';

/** Story host: a card with an action in its header and some content. */
@Component({
  selector: 'app-card-preview',
  imports: [CButton, CCard],
  templateUrl: './card-preview.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CCardPreview {
  readonly VTitle = input('Sections', { alias: 'title' });
  readonly VAction = input(true, { alias: 'action' });
}
