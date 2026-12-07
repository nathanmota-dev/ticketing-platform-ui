import { TestBed } from '@angular/core/testing';
import { CEventOverviewSkeleton } from './event-overview-skeleton';

describe('CEventOverviewSkeleton', () => {
  it('renders an accessible skeleton for the event overview', async () => {
    const VFixture = TestBed.createComponent(CEventOverviewSkeleton);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    expect(VElement.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(VElement.querySelector('.sr-only')?.textContent?.trim()).toBe('Loading the event…');
    expect(VElement.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(0);
  });
});
