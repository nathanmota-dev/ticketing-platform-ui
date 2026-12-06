import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { CButton } from '../../../core/components/button/button';

let VNextDialogId = 0;

/**
 * Asks to confirm an action that can't be undone, such as a delete. Shown while `open` is true; the page closes it
 * on `cancel`, and on `confirm` once the action ends. Esc and a click outside cancel, except while `loading`.
 * Focus goes to Cancel when it opens and back to where it was when it closes.
 */
@Component({
  selector: 'app-confirm-dialog',
  imports: [CButton],
  templateUrl: './confirm-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'MCancel()' },
})
export class CConfirmDialog {
  readonly VOpen = input(false, { alias: 'open', transform: booleanAttribute });
  readonly VTitle = input.required<string>({ alias: 'title' });
  readonly VMessage = input('', { alias: 'message' });
  readonly VConfirmLabel = input('Confirm', { alias: 'confirmLabel' });
  /** Label of the button that closes without acting. Change it when "Cancel" is the action itself. */
  readonly VCancelLabel = input('Cancel', { alias: 'cancelLabel' });
  readonly VLoading = input(false, { alias: 'loading', transform: booleanAttribute });
  /** Shown above the buttons when the action failed. Empty means no error. */
  readonly VError = input('', { alias: 'error' });
  readonly VConfirm = output<void>({ alias: 'confirm' });
  readonly VCancel = output<void>({ alias: 'cancel' });

  protected readonly VTitleId = `app-confirm-dialog-${++VNextDialogId}-title`;
  private readonly VCancelButton = viewChild('cancelButton', {
    read: ElementRef<HTMLButtonElement>,
  });
  private VReturnFocus: HTMLElement | null = null;

  constructor() {
    effect(() => {
      const VButton = this.VCancelButton();
      if (VButton) {
        this.VReturnFocus = document.activeElement as HTMLElement | null;
        VButton.nativeElement.focus();
      } else if (this.VReturnFocus) {
        this.VReturnFocus.focus();
        this.VReturnFocus = null;
      }
    });
  }

  MCancel(): void {
    if (this.VOpen() && !this.VLoading()) {
      this.VCancel.emit();
    }
  }

  MConfirm(): void {
    if (!this.VLoading()) {
      this.VConfirm.emit();
    }
  }

  MBackdropClick(VEvent: MouseEvent): void {
    if (VEvent.target === VEvent.currentTarget) {
      this.MCancel();
    }
  }
}
