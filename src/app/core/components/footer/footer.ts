import { ChangeDetectionStrategy, Component, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CInput } from '../input/input';

@Component({
  selector: 'app-footer',
  imports: [CInput, RouterLink],
  templateUrl: './footer.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CFooter {
  readonly VSubscribe = output<string>({ alias: 'subscribe' });

  protected readonly VEmail = signal('');

  MOnSubscribe(VEvent: SubmitEvent): void {
    VEvent.preventDefault();
    const VEmail = this.VEmail().trim();
    if (!VEmail) return;
    this.VSubscribe.emit(VEmail);
    this.VEmail.set('');
  }
}
