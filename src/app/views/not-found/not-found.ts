import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CButton } from '../../core/components/button/button';
import { VAdminHomePath, VOrganizerHomePath } from '../../core/guards/auth-redirect';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CParticleCode } from '../../features/not-found/components/particle-code/particle-code';

interface INotFoundAction {
  label: string;
  link: string;
}

@Component({
  imports: [CButton, CParticleCode, RouterLink],
  selector: 'app-not-found',
  templateUrl: './not-found.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CNotFound {
  private readonly VAuth = inject(CAuthFacade);
  private readonly VRouter = inject(Router);

  protected readonly VPrimaryAction = computed<INotFoundAction>(() => {
    const VRoles = this.VAuth.VRoles();
    if (VRoles.includes('admin')) {
      return { label: 'Go to Admin', link: VAdminHomePath };
    }
    if (VRoles.includes('organizer')) {
      return { label: 'Go to My Events', link: VOrganizerHomePath };
    }
    return { label: 'Back to Events', link: '/' };
  });

  protected readonly VSecondaryAction = computed<INotFoundAction | null>(() => {
    const VRoles = this.VAuth.VRoles();
    if (VRoles.includes('admin') || VRoles.includes('organizer')) {
      return { label: 'Browse Events', link: '/' };
    }
    return null;
  });

  MNavigate(VLink: string): void {
    void this.VRouter.navigateByUrl(VLink);
  }
}
