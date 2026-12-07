import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CDatePicker } from './date-picker';

@Component({
  imports: [CDatePicker],
  templateUrl: './date-picker.spec.html',
})
class CDatePickerHost {
  readonly VDate = signal('');
  readonly VDateTime = signal('');
  readonly VRequired = signal(false);
  readonly VDisabled = signal(false);
  readonly VError = signal('');
  VBlurCount = 0;

  MOnBlur(): void {
    this.VBlurCount++;
  }
}

describe('CDatePicker', () => {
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
    const VFixture = TestBed.createComponent(CDatePickerHost);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const VPlainTrigger = VElement.querySelector('#search-date') as HTMLButtonElement;
    const VFieldTrigger = VElement.querySelector('#event-start') as HTMLButtonElement;
    return { VFixture, VElement, VPlainTrigger, VFieldTrigger };
  }

  afterEach(() => {
    document.querySelectorAll('.cdk-overlay-container').forEach((VContainer) => {
      VContainer.innerHTML = '';
    });
  });

  it('renders plain variant with placeholder, icon, and formatted date', async () => {
    const { VFixture, VElement, VPlainTrigger } = await FSetup();
    expect(VPlainTrigger.textContent).toContain('Date');
    expect(VPlainTrigger.textContent).toContain('Any date');
    expect(VElement.querySelector('[data-testid="date-icon"]')).not.toBeNull();
    expect(VElement.querySelector('[aria-label="Clear date"]')).toBeNull();

    VFixture.componentInstance.VDate.set('2026-12-07');
    await VFixture.whenStable();
    expect(VPlainTrigger.textContent).toContain('Dec 7, 2026');
    expect(VElement.querySelector('[aria-label="Clear date"]')).not.toBeNull();
  });

  it('opens the calendar popover, selects a day, and clears via the clear button', async () => {
    const { VFixture, VElement, VPlainTrigger } = await FSetup();
    VFixture.componentInstance.VDate.set('2026-12-07');
    await VFixture.whenStable();

    VPlainTrigger.click();
    await VFixture.whenStable();

    const VDay15 = Array.from(document.querySelectorAll<HTMLButtonElement>('button[brnCalendarCellButton]')).find(
      (VButton) =>
        VButton.textContent?.trim() === '15' && VButton.getAttribute('data-outside') !== 'true',
    );
    expect(VDay15).toBeDefined();
    VDay15!.click();
    await VFixture.whenStable();

    expect(VFixture.componentInstance.VDate()).toBe('2026-12-15');
    expect(VPlainTrigger.textContent).toContain('Dec 15, 2026');

    const VClear = VElement.querySelector('[aria-label="Clear date"]') as HTMLButtonElement;
    VClear.click();
    await VFixture.whenStable();
    expect(VFixture.componentInstance.VDate()).toBe('');
  });

  it('formats date and time in field variant and shows validation state', async () => {
    const { VFixture, VElement, VFieldTrigger } = await FSetup();
    expect(VElement.querySelector('label[for="event-start"]')?.textContent?.trim()).toBe('Starts at');
    expect(VFieldTrigger.textContent?.trim()).toBe('Choose start date and time');

    VFixture.componentInstance.VDateTime.set('2026-12-07T19:00');
    await VFixture.whenStable();
    expect(VFieldTrigger.textContent?.trim()).toBe('Dec 7, 2026 · 19:00');

    VFixture.componentInstance.VError.set('Choose when the event starts.');
    VFixture.componentInstance.VRequired.set(true);
    await VFixture.whenStable();

    expect(VElement.querySelector('#event-start-error')?.textContent?.trim()).toBe(
      'Choose when the event starts.',
    );
    expect(VFieldTrigger.getAttribute('aria-invalid')).toBe('true');
    expect(VFieldTrigger.getAttribute('aria-describedby')).toBe('event-start-error');
    expect(VFieldTrigger.getAttribute('aria-required')).toBe('true');
    expect(VElement.querySelector('label[for="event-start"]')?.textContent?.trim()).toBe(
      'Starts at *',
    );
  });

  it('disables the trigger and hides clear when disabled', async () => {
    const { VFixture, VElement, VFieldTrigger } = await FSetup();
    VFixture.componentInstance.VDateTime.set('2026-12-07T19:00');
    VFixture.componentInstance.VDisabled.set(true);
    await VFixture.whenStable();

    expect(VFieldTrigger.disabled).toBe(true);
    expect(VElement.querySelectorAll('[aria-label="Clear date"]').length).toBe(0);
  });

  it('keeps the trigger flush with the box edges so the popover aligns cleanly', async () => {
    const { VPlainTrigger, VFieldTrigger } = await FSetup();
    expect(VPlainTrigger.classList).toContain('py-2.5');
    expect(VPlainTrigger.classList).toContain('pl-4');
    expect(VFieldTrigger.classList).toContain('h-full');
    expect(VFieldTrigger.classList).toContain('pl-4');
  });

  it('updates date and time together when picking a day and changing hour/minute', async () => {
    const { VFixture, VFieldTrigger } = await FSetup();
    VFixture.componentInstance.VDateTime.set('2026-12-07T19:00');
    await VFixture.whenStable();

    VFieldTrigger.click();
    await VFixture.whenStable();

    const VHourTrigger = document.querySelector('button[aria-label="Hour"]') as HTMLButtonElement;
    VHourTrigger.click();
    await VFixture.whenStable();

    const VHour20 = Array.from(document.querySelectorAll<HTMLElement>('hlm-select-item')).find(
      (VItem) => VItem.textContent?.trim() === '20',
    );
    expect(VHour20).toBeDefined();
    VHour20!.click();
    await VFixture.whenStable();

    expect(VFixture.componentInstance.VDateTime()).toBe('2026-12-07T20:00');
    expect(VFieldTrigger.textContent?.trim()).toBe('Dec 7, 2026 · 20:00');
  });
});
