import { TestBed } from '@angular/core/testing';
import { CEventDetailSkeleton } from './event-detail-skeleton';

describe('CEventDetailSkeleton', () => {
  it('renders an accessible skeleton matching the event detail layout', async () => {
    const VFixture = TestBed.createComponent(CEventDetailSkeleton);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    expect(VElement.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(VElement.querySelector('.sr-only')?.textContent?.trim()).toBe('Loading event details…');
    expect(VElement.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(0);
  });
});
