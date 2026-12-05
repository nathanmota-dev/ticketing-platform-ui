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
}

describe('CSelect', () => {
  async function FSetup() {
    const VFixture = TestBed.createComponent(CSelectHost);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const VSelect = VElement.querySelector('select') as HTMLSelectElement;
    return { VFixture, VElement, VSelect };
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
});
