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
  readonly VValue = signal('date');
  readonly VRequired = signal(false);
  readonly VError = signal('');
}

describe('CSelect', () => {
  async function FSetup() {
    const VFixture = TestBed.createComponent(CSelectHost);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const VSelect = VElement.querySelector('select') as HTMLSelectElement;
    const VField = VElement.querySelector('#event-venue') as HTMLSelectElement;
    return { VFixture, VElement, VSelect, VField };
  }

  it('renders the prefix, the options and the selected value', async () => {
    const { VElement, VSelect } = await FSetup();
    expect(VElement.textContent).toContain('Sort:');
    expect(VSelect.options.length).toBe(2);
    expect(VSelect.value).toBe('date');
    expect(VSelect.getAttribute('aria-label')).toBe('Sort:');
  });

  it('updates the bound value when another option is chosen', async () => {
    const { VFixture, VSelect } = await FSetup();
    VSelect.value = 'name';
    VSelect.dispatchEvent(new Event('change'));
    await VFixture.whenStable();
    expect(VFixture.componentInstance.VValue()).toBe('name');
  });

  it('puts the field label above the box and shows its error', async () => {
    const { VFixture, VElement, VField } = await FSetup();
    expect(VElement.querySelector('label[for="event-venue"]')?.textContent?.trim()).toBe('Venue');
    expect(VField.value).toBe('date');

    VFixture.componentInstance.VError.set('Choose a venue.');
    await VFixture.whenStable();
    expect(VElement.querySelector('#event-venue-error')?.textContent?.trim()).toBe(
      'Choose a venue.',
    );
    expect(VField.getAttribute('aria-describedby')).toBe('event-venue-error');

    VFixture.componentInstance.VRequired.set(true);
    await VFixture.whenStable();
    expect(VElement.querySelector('label[for="event-venue"]')?.textContent?.trim()).toBe('Venue *');
    expect(VField.required).toBe(true);
  });
});
