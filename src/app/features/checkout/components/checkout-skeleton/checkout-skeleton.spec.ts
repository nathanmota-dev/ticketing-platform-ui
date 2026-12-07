import { TestBed } from '@angular/core/testing';
import { CCheckoutSkeleton } from './checkout-skeleton';

describe('CCheckoutSkeleton', () => {
  it('renders an accessible skeleton for checkout', async () => {
    const VFixture = TestBed.createComponent(CCheckoutSkeleton);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    expect(VElement.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(VElement.querySelector('.sr-only')?.textContent?.trim()).toBe('Loading your reservation…');
    expect(VElement.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(0);
  });
});
