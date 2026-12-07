import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CLoginForm } from '../login-form/login-form';
import { COrganizerAuthCard } from './organizer-auth-card';

/** Story host: the card with the login form in it. */
@Component({
  selector: 'app-organizer-auth-card-preview',
  imports: [CLoginForm, COrganizerAuthCard],
  templateUrl: './organizer-auth-card-preview.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class COrganizerAuthCardPreview {
  readonly VTitle = input('Organizer Log In', { alias: 'title' });
  readonly VSubtitle = input('Log in to create and manage your events.', { alias: 'subtitle' });
}
