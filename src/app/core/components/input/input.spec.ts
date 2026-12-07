import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CInput } from './input';

@Component({
  imports: [CInput],
  templateUrl: './input.spec.html',
})
class CInputHost {
  readonly VValue = signal('');
  readonly VSearch = signal('');
  readonly VError = signal('');
  VBlurCount = 0;

  MOnBlur(): void {
    this.VBlurCount++;
  }
}

describe('CInput', () => {
  async function FSetup() {
    const VFixture = TestBed.createComponent(CInputHost);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const VInput = VElement.querySelector('input') as HTMLInputElement;
    const VFormInput = VElement.querySelector('#email') as HTMLInputElement;
    return { VFixture, VElement, VInput, VFormInput };
  }

  it('renders the label, the placeholder and the projected icon', async () => {
    const { VElement, VInput } = await FSetup();
    expect(VElement.textContent).toContain('City');
    expect(VInput.placeholder).toBe('All cities');
    expect(VElement.querySelector('[data-testid="input-icon"]')).not.toBeNull();
  });

  it('updates the bound value as the user types', async () => {
    const { VFixture, VInput } = await FSetup();
    VInput.value = 'London';
    VInput.dispatchEvent(new Event('input'));
    await VFixture.whenStable();
    expect(VFixture.componentInstance.VValue()).toBe('London');
  });

  it('puts the form label above the box, tied to the input, with a required indicator', async () => {
    const { VElement, VFormInput } = await FSetup();
    const VLabel = VElement.querySelector('label[for="email"]');
    expect(VLabel?.textContent?.trim()).toBe('Email *');
    expect(VLabel?.querySelector('[aria-hidden="true"]')?.textContent?.trim()).toBe('*');
    expect(VElement.querySelector('label[for="venue-name"]')?.textContent?.trim()).toBe('Venue name');
    expect(VFormInput.getAttribute('aria-label')).toBeNull();
    expect(VFormInput.autocomplete).toBe('email');
    expect(VFormInput.required).toBe(true);
  });

  it('shows the error below the form box and links it to the input', async () => {
    const { VFixture, VElement, VFormInput } = await FSetup();
    expect(VFormInput.getAttribute('aria-invalid')).toBeNull();

    VFixture.componentInstance.VError.set('The password is incorrect.');
    await VFixture.whenStable();

    const VError = VElement.querySelector('#email-error');
    expect(VError?.textContent?.trim()).toBe('The password is incorrect.');
    expect(VFormInput.getAttribute('aria-invalid')).toBe('true');
    expect(VFormInput.getAttribute('aria-describedby')).toBe('email-error');
  });

  it('puts the field label above the smaller box and shows its error', async () => {
    const { VFixture, VElement } = await FSetup();
    expect(VElement.querySelector('label[for="venue-name"]')?.classList).toContain('text-sm');

    VFixture.componentInstance.VError.set('Enter the venue name.');
    await VFixture.whenStable();
    expect(VElement.querySelector('#venue-name-error')?.textContent?.trim()).toBe(
      'Enter the venue name.',
    );
    expect(VElement.querySelector('#newsletter-email-error')?.textContent?.trim()).toBe(
      'Enter the venue name.',
    );
  });

  it('emits blurred when the native input loses focus', async () => {
    const { VFixture, VFormInput } = await FSetup();
    VFormInput.dispatchEvent(new Event('blur'));
    await VFixture.whenStable();
    expect(VFixture.componentInstance.VBlurCount).toBe(1);
  });

  it('shows a custom clear button only when a search input has text and clears it on click', async () => {
    const { VFixture, VElement } = await FSetup();
    const VSearchInput = VElement.querySelector('#search-event') as HTMLInputElement;
    expect(VElement.querySelector('[aria-label="Clear search"]')).toBeNull();

    VSearchInput.value = 'Coldplay';
    VSearchInput.dispatchEvent(new Event('input'));
    await VFixture.whenStable();

    const VClear = VElement.querySelector('[aria-label="Clear search"]') as HTMLButtonElement;
    expect(VClear).not.toBeNull();
    expect(VClear.closest('label')).toBeNull();

    VClear.click();
    await VFixture.whenStable();

    expect(VFixture.componentInstance.VSearch()).toBe('');
    expect(VSearchInput.value).toBe('');
    expect(VElement.querySelector('[aria-label="Clear search"]')).toBeNull();
  });
});
