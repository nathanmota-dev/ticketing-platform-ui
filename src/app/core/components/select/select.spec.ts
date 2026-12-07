import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CSelect, ISelectOption } from './select';

@Component({
  imports: [CSelect],
  templateUrl: './select.spec.html',
})
class CSelectHost {
  readonly VOptions: ISelectOption[] = [
    { value: 'date', label: 'Date' },
    { value: 'name', label: 'Name' },
  ];
  readonly VFieldOptions: ISelectOption[] = [
    { value: '', label: 'Choose a venue' },
    { value: 'date', label: 'Date' },
    { value: 'name', label: 'Name' },
  ];
  readonly VValue = signal('date');
  readonly VFieldValue = signal('');
  readonly VRequired = signal(false);
  readonly VDisabled = signal(false);
  readonly VError = signal('');
  VBlurCount = 0;

  MOnBlur(): void {
    this.VBlurCount++;
  }
}

describe('CSelect', () => {
  beforeAll(() => {
    if (!HTMLElement.prototype.scrollIntoView) {
      HTMLElement.prototype.scrollIntoView = vi.fn();
    }
    if (typeof ResizeObserver === 'undefined') {
      globalThis.ResizeObserver = class {
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
      };
    }
  });

  async function FSetup() {
    const VFixture = TestBed.createComponent(CSelectHost);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const VChip = VElement.querySelector('#sort-select') as HTMLButtonElement;
    const VField = VElement.querySelector('#event-venue') as HTMLButtonElement;
    return { VFixture, VElement, VChip, VField };
  }

  afterEach(() => {
    document.querySelectorAll('.cdk-overlay-container').forEach((VContainer) => {
      VContainer.innerHTML = '';
    });
  });

  it('renders the prefix, the selected label, and updates when another option is chosen', async () => {
    const { VFixture, VChip } = await FSetup();
    expect(VChip.textContent).toContain('Sort:');
    expect(VChip.textContent).toContain('Date');
    expect(VChip.getAttribute('aria-label')).toBe('Sort:');

    VChip.click();
    await VFixture.whenStable();

    const VItems = Array.from(document.querySelectorAll<HTMLElement>('hlm-select-item'));
    expect(VItems.map((VItem) => VItem.textContent?.trim())).toEqual(['Date', 'Name']);

    VItems[1].click();
    await VFixture.whenStable();

    expect(VFixture.componentInstance.VValue()).toBe('name');
    expect(VChip.textContent).toContain('Name');
  });

  it('shows the empty-value option as placeholder and excludes it from the dropdown list', async () => {
    const { VFixture, VField } = await FSetup();
    expect(VField.textContent?.trim()).toBe('Choose a venue');

    VField.click();
    await VFixture.whenStable();

    const VItems = Array.from(document.querySelectorAll<HTMLElement>('hlm-select-item'));
    expect(VItems.map((VItem) => VItem.textContent?.trim())).toEqual(['Date', 'Name']);
  });

  it('puts the field label above the box, shows its error, and supports disabled', async () => {
    const { VFixture, VElement, VField } = await FSetup();
    expect(VElement.querySelector('label[for="event-venue"]')?.textContent?.trim()).toBe('Venue');

    VFixture.componentInstance.VError.set('Choose a venue.');
    await VFixture.whenStable();
    expect(VElement.querySelector('#event-venue-error')?.textContent?.trim()).toBe(
      'Choose a venue.',
    );
    expect(VField.getAttribute('aria-describedby')).toBe('event-venue-error');
    expect(VField.getAttribute('aria-invalid')).toBe('true');

    VFixture.componentInstance.VRequired.set(true);
    VFixture.componentInstance.VDisabled.set(true);
    await VFixture.whenStable();
    expect(VElement.querySelector('label[for="event-venue"]')?.textContent?.trim()).toBe('Venue *');
    expect(VField.getAttribute('aria-required')).toBe('true');
    expect(VField.disabled).toBe(true);
  });
});
