import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CTextarea } from './textarea';

@Component({
  imports: [CTextarea],
  templateUrl: './textarea.spec.html',
})
class CTextareaHost {
  readonly VValue = signal('Doors open at 7 pm.');
  readonly VRequired = signal(false);
  readonly VError = signal('');
}

describe('CTextarea', () => {
  async function FSetup() {
    const VFixture = TestBed.createComponent(CTextareaHost);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const VTextarea = VElement.querySelector('textarea') as HTMLTextAreaElement;
    return { VFixture, VElement, VTextarea };
  }

  it('renders the label tied to the box and the bound value', async () => {
    const { VElement, VTextarea } = await FSetup();
    expect(VElement.querySelector('label[for="event-description"]')?.textContent?.trim()).toBe(
      'Description',
    );
    expect(VTextarea.value).toBe('Doors open at 7 pm.');
  });

  it('updates the bound value and shows the error', async () => {
    const { VFixture, VElement, VTextarea } = await FSetup();
    VTextarea.value = 'Doors open at 8 pm.';
    VTextarea.dispatchEvent(new Event('input'));
    VFixture.componentInstance.VError.set('Use up to 5000 characters.');
    await VFixture.whenStable();

    expect(VFixture.componentInstance.VValue()).toBe('Doors open at 8 pm.');
    expect(VElement.querySelector('#event-description-error')?.textContent?.trim()).toBe(
      'Use up to 5000 characters.',
    );
    expect(VTextarea.getAttribute('aria-invalid')).toBe('true');

    VFixture.componentInstance.VRequired.set(true);
    await VFixture.whenStable();
    expect(VElement.querySelector('label[for="event-description"]')?.textContent?.trim()).toBe(
      'Description *',
    );
    expect(VTextarea.required).toBe(true);
  });
});
