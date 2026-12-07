import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CButton } from '../../core/components/button/button';
import { VOrganizerLoginPath, VOrganizerRegisterPath } from '../../core/guards/auth-redirect';
import { CAuthFacade } from '../../core/services/auth-facade';

const VSteps = [
  { title: 'Create your event', text: 'Set the name, the date, the venue and the flyer.' },
  { title: 'Add tickets', text: 'Set the price of each section of the venue.' },
  { title: 'Publish', text: 'Review everything and put your event on sale.' },
];

/**
 * The way in for organizers, opened from the navbar. A visitor goes on to the organizer sign up or login; a customer
 * learns that they need another account, because the API sets the role only at sign up.
 */
@Component({
  selector: 'app-create-event',
  imports: [CButton, RouterLink],
  templateUrl: './create-event.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CCreateEvent {
  private readonly VAuth = inject(CAuthFacade);
  private readonly VRouter = inject(Router);

  protected readonly VSteps = VSteps;
  protected readonly VLoginPath = VOrganizerLoginPath;
  protected readonly VUser = this.VAuth.VCurrentUser;
  protected readonly VLoggingOut = signal(false);

  MGetStarted(): void {
    void this.VRouter.navigateByUrl(VOrganizerRegisterPath);
  }

  MSwitchAccount(): void {
    this.VLoggingOut.set(true);
    this.VAuth.MLogout(VOrganizerRegisterPath).subscribe({
      error: () => this.VLoggingOut.set(false),
    });
  }
}
