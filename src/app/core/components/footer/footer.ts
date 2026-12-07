import { ChangeDetectionStrategy, Component, computed, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { VNewsletterSchema } from '../../schemas/common-schemas';
import { FValidateSchema } from '../../schemas/zod-validation';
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
  private readonly VTouched = signal(false);
  private readonly VSubmitted = signal(false);

  private readonly VClientError = computed(
    () => FValidateSchema<'email'>(VNewsletterSchema, { email: this.VEmail() }).email ?? '',
  );
  protected readonly VEmailError = computed(() =>
    this.VSubmitted() || this.VTouched() ? this.VClientError() : '',
  );

  MSetEmail(VValue: string): void {
    this.VEmail.set(VValue);
    if (!VValue.trim() && !this.VSubmitted()) {
      this.VTouched.set(false);
    }
  }

  MBlur(): void {
    if (this.VEmail().trim()) {
      this.VTouched.set(true);
    }
  }

  MOnSubscribe(VEvent: SubmitEvent): void {
    VEvent.preventDefault();
    this.VSubmitted.set(true);
    if (this.VClientError()) {
      return;
    }
    this.VSubscribe.emit(this.VEmail().trim());
    this.VEmail.set('');
    this.VTouched.set(false);
    this.VSubmitted.set(false);
  }
}
