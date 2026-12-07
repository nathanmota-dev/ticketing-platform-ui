import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FOrganizerReturnUrl, VOrganizerRegisterPath } from '../../core/guards/auth-redirect';
import { IUser } from '../../core/interfaces/user/user';
import { CLoginForm } from '../../shared/components/login-form/login-form';
import { COrganizerAuthCard } from '../../shared/components/organizer-auth-card/organizer-auth-card';

@Component({
  selector: 'app-organizer-login',
  imports: [CLoginForm, COrganizerAuthCard],
  templateUrl: './organizer-login.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class COrganizerLogin {
  private readonly VRouter = inject(Router);

  protected readonly VRegisterPath = VOrganizerRegisterPath;
  protected readonly VReturnUrl = inject(ActivatedRoute).snapshot.queryParamMap.get('returnUrl');

  MContinue(VUser: IUser): void {
    void this.VRouter.navigateByUrl(FOrganizerReturnUrl(this.VReturnUrl, VUser.roles));
  }
}
