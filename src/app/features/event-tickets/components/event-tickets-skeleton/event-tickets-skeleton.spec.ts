import { TestBed } from '@angular/core/testing';
import { CEventTicketsSkeleton } from './event-tickets-skeleton';

describe('CEventTicketsSkeleton', () => {
  it('renders an accessible skeleton for the event tickets page', async () => {
    const VFixture = TestBed.createComponent(CEventTicketsSkeleton);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    expect(VElement.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(VElement.querySelector('.sr-only')?.textContent?.trim()).toBe('Loading the tickets…');
    expect(VElement.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(0);
  });
});
