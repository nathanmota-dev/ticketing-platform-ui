import { TestBed } from '@angular/core/testing';
import { CEventsGridSkeleton } from './events-grid-skeleton';

describe('CEventsGridSkeleton', () => {
  it('renders eight event card skeletons by default using HlmSkeleton', async () => {
    const VFixture = TestBed.createComponent(CEventsGridSkeleton);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    expect(VElement.querySelectorAll('[data-testid="event-card-skeleton"]')).toHaveLength(8);
    expect(VElement.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(0);
    expect(VElement.querySelector('.sr-only')?.textContent?.trim()).toBe('Loading events…');
  });
});
