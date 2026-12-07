import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FOrganizerReturnUrl, VOrganizerLoginPath } from '../../core/guards/auth-redirect';
import { IUser } from '../../core/interfaces/user/user';
import { CRegisterForm } from '../../shared/components/register-form/register-form';
import { COrganizerAuthCard } from '../../shared/components/organizer-auth-card/organizer-auth-card';

@Component({
  selector: 'app-organizer-register',
  imports: [CRegisterForm, COrganizerAuthCard],
  templateUrl: './organizer-register.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class COrganizerRegister {
  private readonly VRouter = inject(Router);

  protected readonly VLoginPath = VOrganizerLoginPath;
  protected readonly VReturnUrl = inject(ActivatedRoute).snapshot.queryParamMap.get('returnUrl');

  MContinue(VUser: IUser): void {
    void this.VRouter.navigateByUrl(FOrganizerReturnUrl(this.VReturnUrl, VUser.roles));
  }
}
