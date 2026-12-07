import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FSafeReturnUrl } from '../../core/guards/auth-redirect';
import { CRegisterForm } from '../../shared/components/register-form/register-form';

@Component({
  selector: 'app-register',
  imports: [CRegisterForm],
  templateUrl: './register.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CRegister {
  private readonly VRouter = inject(Router);

  protected readonly VReturnUrl = inject(ActivatedRoute).snapshot.queryParamMap.get('returnUrl');

  MContinue(): void {
    void this.VRouter.navigateByUrl(FSafeReturnUrl(this.VReturnUrl));
  }
}
