import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { IEvent } from '../../core/interfaces/event/event';
import { IEventTickets } from '../../core/interfaces/ticket/event-tickets';
import { IVenue } from '../../core/interfaces/venue/venue';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CEventFacade } from '../../core/services/event-facade';
import { CTicketFacade } from '../../core/services/ticket-facade';
import { CVenueFacade } from '../../core/services/venue-facade';
import { CEventDetail } from './event-detail';

const VSampleEvent: IEvent = {
  id: 'event-1',
  name: 'Taylor Swift: The Eras Tour',
  description: 'A career-spanning concert night with special stage production.',
  category: 'Concert',
  startsAt: '2027-03-22T20:00:00Z',
  endsAt: '2027-03-22T23:00:00Z',
  status: 'published',
  organizerId: 'org-1',
  venue: {
    id: 'venue-1',
    name: 'Royal Albert Hall',
    city: 'London',
    state: 'LDN',
    country: 'UK',
  },
  flyerKey: 'uploads/org-1/flyer.jpg',
  flyerUrl: 'https://example.com/taylor.jpg',
  createdAt: '2026-12-01T10:00:00Z',
  updatedAt: '2026-12-01T10:00:00Z',
};

const VSampleTickets: IEventTickets = {
  eventId: 'event-1',
  sections: [
    {
      sectionId: 'sec-floor',
      name: 'Floor',
      type: 'general_admission',
      capacity: 1500,
      ticketCount: 1500,
      currentBatch: { number: 2, price: 180, quantity: 1000, available: 840 },
      batches: [
        { number: 1, price: 140, quantity: 500, available: 0 },
        { number: 2, price: 180, quantity: 1000, available: 840 },
      ],
    },
    {
      sectionId: 'sec-lower',
      name: 'Lower Seats',
      type: 'seated',
      capacity: 200,
      ticketCount: 200,
      currentBatch: { number: 1, price: 280, quantity: 200, available: 35 },
      batches: [{ number: 1, price: 280, quantity: 200, available: 35 }],
    },
    {
      sectionId: 'sec-vip',
      name: 'VIP Box',
      type: 'seated',
      capacity: 40,
      ticketCount: 40,
      currentBatch: null,
      batches: [{ number: 1, price: 650, quantity: 40, available: 0 }],
    },
  ],
};

const VSampleVenue: IVenue = {
  id: 'venue-1',
  name: 'Royal Albert Hall',
  address: 'Kensington Gore',
  city: 'London',
  state: 'LDN',
  country: 'UK',
  capacity: 1740,
  createdById: 'org-1',
  createdAt: '2026-12-01T09:00:00Z',
  updatedAt: '2026-12-01T09:00:00Z',
  sections: [],
};

describe('CEventDetail', () => {
  async function FSetup(
    VOptions: {
      authenticated?: boolean;
      event?: IEvent;
      eventError?: unknown;
      tickets?: IEventTickets;
    } = {},
  ) {
    const VParamMap = convertToParamMap({ id: 'event-1' });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(VParamMap),
            snapshot: { paramMap: VParamMap },
          },
        },
        {
          provide: CEventFacade,
          useValue: {
            MGet: () =>
              VOptions.eventError
                ? throwError(() => VOptions.eventError)
                : of(VOptions.event ?? VSampleEvent),
          },
        },
        {
          provide: CTicketFacade,
          useValue: {
            MGetAvailability: () => of(VOptions.tickets ?? VSampleTickets),
          },
        },
        {
          provide: CVenueFacade,
          useValue: {
            MGet: () => of(VSampleVenue),
          },
        },
        {
          provide: CAuthFacade,
          useValue: {
            VIsAuthenticated: () => VOptions.authenticated ?? false,
          },
        },
      ],
    });

    const VNavigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const VFixture = TestBed.createComponent(CEventDetail);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    return { VFixture, VElement, VNavigate };
  }

  it('renders event metadata, description, directions link and section cards', async () => {
    const { VElement } = await FSetup();

    expect(VElement.querySelector('h1')?.textContent).toContain('Taylor Swift: The Eras Tour');
    expect(VElement.textContent).toContain('Royal Albert Hall, London');
    expect(VElement.textContent).toContain('Kensington Gore');
    expect(VElement.textContent).toContain('career-spanning concert night');
    expect(VElement.querySelectorAll('app-section-card').length).toBe(3);

    const VDirectionsLink = Array.from(VElement.querySelectorAll('a')).find((VLink) =>
      VLink.textContent?.includes('Get Direction'),
    );
    expect(VDirectionsLink?.getAttribute('href')).toContain('google.com/maps/search');
  });

  it('redirects a visitor to login with returnUrl when selecting a section', async () => {
    const { VElement, VNavigate } = await FSetup({ authenticated: false });
    const VButton = VElement.querySelector('app-section-card button') as HTMLButtonElement;

    VButton.click();

    expect(VNavigate).toHaveBeenCalledWith(['/login'], {
      queryParams: { returnUrl: '/events/event-1' },
    });
  });

  it('shows a selection notice for a logged-in user clicking an available section', async () => {
    const { VFixture, VElement } = await FSetup({ authenticated: true });
    const VButton = VElement.querySelector('app-section-card button') as HTMLButtonElement;

    VButton.click();
    await VFixture.whenStable();

    const VNotice = VElement.querySelector('[data-testid="section-selection-notice"]');
    expect(VNotice).not.toBeNull();
    expect(VNotice?.textContent).toContain('Floor');
  });

  it('disables section actions and displays status banner for a cancelled event', async () => {
    const { VElement } = await FSetup({
      event: { ...VSampleEvent, status: 'cancelled' },
    });

    expect(VElement.textContent).toContain('This event has been cancelled');
    const VButtons = Array.from(
      VElement.querySelectorAll('app-section-card button'),
    ) as HTMLButtonElement[];
    expect(VButtons.every((VButton) => VButton.disabled)).toBe(true);
  });

  it('renders a not found alert when the event does not exist', async () => {
    const { VElement } = await FSetup({
      eventError: { status: 404, code: 'EventNotFound', message: 'Event not found.' },
    });

    const VAlert = VElement.querySelector('[role="alert"]');
    expect(VAlert).not.toBeNull();
    expect(VAlert?.textContent).toContain('Event not found.');
  });
});
