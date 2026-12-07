import { TestBed } from '@angular/core/testing';
import { CFormSkeleton } from './form-skeleton';

describe('CFormSkeleton', () => {
  async function FSetup(VInputs: { label?: string; cards?: number } = {}) {
    const VFixture = TestBed.createComponent(CFormSkeleton);
    if (VInputs.label !== undefined) {
      VFixture.componentRef.setInput('label', VInputs.label);
    }
    if (VInputs.cards !== undefined) {
      VFixture.componentRef.setInput('cards', VInputs.cards);
    }
    await VFixture.whenStable();
    return VFixture.nativeElement as HTMLElement;
  }

  it('renders two form card placeholders and an accessible loading announcement by default', async () => {
    const VElement = await FSetup();
    const VWrapper = VElement.querySelector('[data-testid="form-skeleton"]');
    expect(VWrapper?.getAttribute('aria-busy')).toBe('true');
    expect(VElement.querySelector('.sr-only')?.textContent?.trim()).toBe('Loading…');
    expect(VElement.querySelectorAll('[data-testid="form-skeleton-card"]')).toHaveLength(2);
    expect(VElement.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(0);
  });

  it('renders the requested number of cards and custom screen-reader label', async () => {
    const VElement = await FSetup({ label: 'Loading the event…', cards: 3 });
    expect(VElement.querySelector('.sr-only')?.textContent?.trim()).toBe('Loading the event…');
    expect(VElement.querySelectorAll('[data-testid="form-skeleton-card"]')).toHaveLength(3);
  });
});
