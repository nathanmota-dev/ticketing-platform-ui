import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { VUploadPolicy } from '../../../../core/interfaces/upload/upload-policy';

/** Shows the event's flyer and picks a new image. The file is only uploaded when the form is saved. */
@Component({
  selector: 'app-flyer-picker',
  templateUrl: './flyer-picker.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CFlyerPicker {
  readonly VImageUrl = input<string | null>(null, { alias: 'imageUrl' });
  readonly VError = input('', { alias: 'error' });
  readonly VFileChange = output<File>({ alias: 'fileChange' });

  protected readonly VAccept = VUploadPolicy.AcceptedTypes.join(',');

  MOnFile(VEvent: Event): void {
    const VInput = VEvent.target as HTMLInputElement;
    const VFile = VInput.files?.[0];
    if (VFile) {
      this.VFileChange.emit(VFile);
    }
    VInput.value = '';
  }
}
