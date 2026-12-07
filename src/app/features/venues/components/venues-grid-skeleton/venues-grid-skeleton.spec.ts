import { TestBed } from '@angular/core/testing';
import { CVenuesGridSkeleton } from './venues-grid-skeleton';

describe('CVenuesGridSkeleton', () => {
  it('renders six venue card placeholders by default', async () => {
    const VFixture = TestBed.createComponent(CVenuesGridSkeleton);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    expect(VElement.querySelectorAll('[data-testid="venue-card-skeleton"]')).toHaveLength(6);
    expect(VElement.querySelector('.sr-only')?.textContent?.trim()).toBe('Loading venues…');
    expect(VElement.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(0);
  });
});
