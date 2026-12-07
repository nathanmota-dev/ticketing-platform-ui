import { TestBed } from '@angular/core/testing';
import { IEventSummary } from '../../../../core/interfaces/event/event-summary';
import { CFeaturedBanner } from './featured-banner';

const VSampleEvents: IEventSummary[] = [
  {
    id: 'event-1',
    name: 'Taylor Swift: The Eras Tour',
    category: 'Concert',
    startsAt: '2027-03-22T20:00:00Z',
    endsAt: null,
    status: 'published',
    organizerId: 'org-1',
    venue: {
      id: 'venue-1',
      name: 'Royal Albert Hall',
      city: 'London',
      state: 'LDN',
      country: 'UK',
    },
    flyerUrl: 'https://example.com/taylor.jpg',
  },
  {
    id: 'event-2',
    name: 'Coldplay: Music of the Spheres',
    category: 'Concert',
    startsAt: '2027-03-16T21:00:00Z',
    endsAt: null,
    status: 'published',
    organizerId: 'org-1',
    venue: {
      id: 'venue-2',
      name: 'Wembley Stadium',
      city: 'London',
      state: 'LDN',
      country: 'UK',
    },
    flyerUrl: null,
  },
];

describe('CFeaturedBanner', () => {
  it('renders slides without price and emits the selected event on Get Tickets', async () => {
    const VFixture = TestBed.createComponent(CFeaturedBanner);
    VFixture.componentRef.setInput('events', VSampleEvents);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    const VEmitted: IEventSummary[] = [];
    VFixture.componentInstance.VGetTickets.subscribe((VEvent) => VEmitted.push(VEvent));

    expect(VElement.querySelectorAll('swiper-slide').length).toBe(2);
    expect(VElement.textContent).toContain('Taylor Swift: The Eras Tour');
    expect(VElement.textContent).not.toContain('From R$');

    const VGetTicketsButton = VElement.querySelector('swiper-slide button') as HTMLButtonElement;
    VGetTicketsButton.click();
    expect(VEmitted).toEqual([VSampleEvents[0]]);
  });

  it('updates the active indicator dot when clicked', async () => {
    const VFixture = TestBed.createComponent(CFeaturedBanner);
    VFixture.componentRef.setInput('events', VSampleEvents);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    const VDot = VElement.querySelector(
      '[aria-label="Show featured event 2"]',
    ) as HTMLButtonElement;
    VDot.click();
    await VFixture.whenStable();

    expect(VDot.getAttribute('aria-current')).toBe('true');
    expect(
      VElement.querySelector('[aria-label="Show featured event 1"]')?.getAttribute('aria-current'),
    ).toBeNull();
  });

  it('shows the fallback hero when no featured events are available', async () => {
    const VFixture = TestBed.createComponent(CFeaturedBanner);
    VFixture.componentRef.setInput('events', []);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    expect(VElement.querySelector('[data-testid="featured-banner-fallback"]')).not.toBeNull();
    expect(VElement.textContent).toContain('Find your next live experience');
  });

  it('shows a skeleton placeholder while featured events are loading', async () => {
    const VFixture = TestBed.createComponent(CFeaturedBanner);
    VFixture.componentRef.setInput('events', []);
    VFixture.componentRef.setInput('loading', true);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    expect(VElement.querySelector('[data-testid="featured-banner-skeleton"]')).not.toBeNull();
    expect(VElement.querySelector('[data-testid="featured-banner-fallback"]')).toBeNull();
    expect(VElement.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(0);
  });
});
