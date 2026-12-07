import { ChangeDetectionStrategy, Component, effect, input, output } from '@angular/core';
import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';

interface IDialogContext {
  close: () => void;
}

/** Confirmation modal (spartan/ui alert-dialog) for cancelling a pending checkout reservation. */
@Component({
  selector: 'app-cancel-booking-dialog',
  imports: [HlmAlertDialogImports],
  templateUrl: './cancel-booking-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CCancelBookingDialog {
  readonly VCancelling = input(false, { alias: 'cancelling' });
  readonly VDisabled = input(false, { alias: 'disabled' });
  readonly VConfirmCancel = output<void>({ alias: 'confirmCancel' });

  private VActiveClose: (() => void) | null = null;
  private VWasCancelling = false;

  constructor() {
    effect(() => {
      const VCurrent = this.VCancelling();
      if (this.VWasCancelling && !VCurrent && this.VActiveClose) {
        const VClose = this.VActiveClose;
        this.VActiveClose = null;
        VClose();
      }
      this.VWasCancelling = VCurrent;
    });
  }

  MConfirm(VContext: IDialogContext): void {
    if (this.VCancelling() || this.VDisabled()) {
      return;
    }
    this.VActiveClose = () => VContext.close();
    this.VConfirmCancel.emit();
  }
}
