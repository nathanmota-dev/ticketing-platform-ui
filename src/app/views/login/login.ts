import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FLandingPathFor, FSafeReturnUrl } from '../../core/guards/auth-redirect';
import { IUser } from '../../core/interfaces/user/user';
import { CLoginForm } from '../../shared/components/login-form/login-form';

@Component({
  selector: 'app-login',
  imports: [CLoginForm],
  templateUrl: './login.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CLogin {
  private readonly VRouter = inject(Router);

  protected readonly VReturnUrl = inject(ActivatedRoute).snapshot.queryParamMap.get('returnUrl');

  MContinue(VUser: IUser): void {
    void this.VRouter.navigateByUrl(FSafeReturnUrl(this.VReturnUrl, FLandingPathFor(VUser.roles)));
  }
}
