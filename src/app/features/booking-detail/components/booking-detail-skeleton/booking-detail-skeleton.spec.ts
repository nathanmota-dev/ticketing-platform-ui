import { TestBed } from '@angular/core/testing';
import { CBookingDetailSkeleton } from './booking-detail-skeleton';

describe('CBookingDetailSkeleton', () => {
  it('renders an accessible skeleton for booking details', async () => {
    const VFixture = TestBed.createComponent(CBookingDetailSkeleton);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    expect(VElement.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(VElement.querySelector('.sr-only')?.textContent?.trim()).toBe('Loading booking details…');
    expect(VElement.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(0);
  });
});
