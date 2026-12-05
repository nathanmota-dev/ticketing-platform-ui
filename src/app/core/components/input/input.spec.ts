import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CInput } from './input';

@Component({
  imports: [CInput],
  templateUrl: './input.spec.html',
})
class CInputHost {
  readonly VValue = signal('');
}

describe('CInput', () => {
  async function FSetup() {
    const VFixture = TestBed.createComponent(CInputHost);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const VInput = VElement.querySelector('input') as HTMLInputElement;
    return { VFixture, VElement, VInput };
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
});
