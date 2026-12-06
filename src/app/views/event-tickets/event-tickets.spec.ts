import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { IAppError } from '../../core/interfaces/common/app-error';
import { IEvent } from '../../core/interfaces/event/event';
import { IEventTickets } from '../../core/interfaces/ticket/event-tickets';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CEventFacade } from '../../core/services/event-facade';
import { CTicketFacade } from '../../core/services/ticket-facade';
import { CEventTickets } from './event-tickets';

const VEventMock: IEvent = {
  id: 'e1',
  name: 'Rock in Rio Warm-up',
  description: null,
  category: 'Concert',
  startsAt: '2099-07-05T21:00:00Z',
  endsAt: null,
  status: 'draft',
  organizerId: 'me',
  venue: {
    id: 'v1',
    name: 'Jeunesse Arena',
    city: 'Rio de Janeiro',
    state: 'RJ',
    country: 'Brasil',
  },
  flyerKey: null,
  flyerUrl: null,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

const VEmptyTickets: IEventTickets = {
  eventId: 'e1',
  sections: [
    {
      sectionId: 's-floor',
      name: 'Floor',
      type: 'general_admission',
      capacity: 1000,
      ticketCount: 0,
      currentBatch: null,
      batches: [],
    },
    {
      sectionId: 's-seats',
      name: 'Seats',
      type: 'seated',
      capacity: 300,
      ticketCount: 0,
      currentBatch: null,
      batches: [],
    },
  ],
};

const VWithBatch: IEventTickets = {
  ...VEmptyTickets,
  sections: [
    {
      ...VEmptyTickets.sections[0],
      ticketCount: 400,
      currentBatch: { number: 1, price: 120, quantity: 400, available: 400 },
      batches: [{ number: 1, price: 120, quantity: 400, available: 400 }],
    },
    VEmptyTickets.sections[1],
  ],
};

interface ISetupOptions {
  event?: IEvent;
  isAdmin?: boolean;
  get?: ReturnType<typeof vi.fn>;
  availability?: ReturnType<typeof vi.fn>;
  addBatch?: ReturnType<typeof vi.fn>;
}

describe('CEventTickets', () => {
  async function FSetup({
    event = VEventMock,
    isAdmin = false,
    get = vi.fn(() => of(event)),
    availability = vi.fn(() => of(VEmptyTickets)),
    addBatch = vi.fn(() => of({})),
  }: ISetupOptions = {}) {
    const VTicketFacade = {
      MGetAvailability: availability,
      MGetFreeRows: vi.fn(() => of(['A', 'B', 'C'])),
      MAddBatch: addBatch,
    };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: CAuthFacade,
          useValue: { VCurrentUser: () => ({ id: 'me' }), MHasRole: () => isAdmin },
        },
        { provide: CEventFacade, useValue: { MGet: get } },
        { provide: CTicketFacade, useValue: VTicketFacade },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: 'e1' }) } },
        },
      ],
    });
    const VNavigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const VFixture = TestBed.createComponent(CEventTickets);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const FButton = (VText: string) =>
      [...VElement.querySelectorAll('button')].find(
        (VButton) => VButton.textContent?.trim() === VText,
      ) as HTMLButtonElement | undefined;
    const FType = (VSelector: string, VValue: string) => {
      const VInput = VElement.querySelector(VSelector) as HTMLInputElement;
      VInput.value = VValue;
      VInput.dispatchEvent(new Event('input'));
    };
    return { VFixture, VElement, VTicketFacade, VNavigate, FButton, FType };
  }

  it('shows each section, loads the free rows of seated ones, and needs tickets to continue', async () => {
    const { VElement, VTicketFacade, FButton } = await FSetup();

    expect(VElement.querySelectorAll('app-section-batches')).toHaveLength(2);
    expect(VTicketFacade.MGetFreeRows).toHaveBeenCalledTimes(1);
    expect(VTicketFacade.MGetFreeRows).toHaveBeenCalledWith('e1', 's-seats');
    expect(VElement.querySelector('app-event-steps')).not.toBeNull();
    expect(FButton('Continue to Publish')!.disabled).toBe(true);
    expect(VElement.textContent).toContain('Add a batch to at least one section to publish.');
  });

  it('adds a batch and shows it once the availability reloads', async () => {
    const VAvailability = vi
      .fn()
      .mockReturnValueOnce(of(VEmptyTickets))
      .mockReturnValueOnce(of(VWithBatch));
    const { VFixture, VElement, VTicketFacade, VNavigate, FButton, FType } = await FSetup({
      availability: VAvailability,
    });

    FType('#batch-s-floor-price', '120');
    FType('#batch-s-floor-quantity', '400');
    // Render the typed values, as the browser does after each key.
    await VFixture.whenStable();
    (
      VElement.querySelector('form[aria-label="New batch of Floor"]') as HTMLFormElement
    ).dispatchEvent(new Event('submit'));
    await VFixture.whenStable();

    expect(VTicketFacade.MAddBatch).toHaveBeenCalledWith('e1', {
      sectionId: 's-floor',
      price: 120,
      quantity: 400,
    });
    expect(VAvailability).toHaveBeenCalledTimes(2);
    expect(VElement.querySelector('[data-testid="tickets-total"]')?.textContent?.trim()).toBe(
      '400',
    );
    expect((VElement.querySelector('#batch-s-floor-price') as HTMLInputElement).value).toBe('');

    FButton('Continue to Publish')!.click();
    expect(VNavigate).toHaveBeenCalledWith(['/organizer/events', 'e1', 'publish']);
  });

  it('shows why a batch failed next to its section', async () => {
    const VError: IAppError = {
      status: 409,
      code: 'SectionCapacityExceeded',
      message: "The section doesn't have that many places left.",
    };
    const { VFixture, VElement, FType } = await FSetup({
      addBatch: vi.fn(() => throwError(() => VError)),
    });
    FType('#batch-s-floor-price', '120');
    (
      VElement.querySelector('form[aria-label="New batch of Floor"]') as HTMLFormElement
    ).dispatchEvent(new Event('submit'));
    await VFixture.whenStable();

    const VFloorCard = VElement.querySelectorAll('app-section-batches')[0];
    expect(VFloorCard.querySelector('[role="alert"]')?.textContent).toContain('places left');
  });

  it('opens a cancelled event read only, with a way back to its page', async () => {
    const { VElement, FButton } = await FSetup({
      event: { ...VEventMock, status: 'cancelled' },
      availability: vi.fn(() => of(VWithBatch)),
    });
    expect(VElement.textContent).toContain('This event was cancelled');
    expect(VElement.querySelector('form')).toBeNull();
    expect(VElement.querySelector('app-event-steps')).toBeNull();
    expect(FButton('Back to the Event')).toBeDefined();
  });

  it('says the event was not found for a 404', async () => {
    const VError: IAppError = { status: 404, code: null, message: 'x' };
    const { VElement } = await FSetup({
      get: vi.fn(() => throwError(() => VError)),
      availability: vi.fn(() => throwError(() => VError)),
    });
    expect(VElement.querySelector('[role="alert"] p')?.textContent).toBe('Event not found.');
  });

  it('keeps the form of a section as typed when another section gets a batch', async () => {
    const { VFixture, VElement, FType } = await FSetup({
      availability: vi
        .fn()
        .mockReturnValueOnce(of(VEmptyTickets))
        .mockReturnValueOnce(of(structuredClone(VWithBatch))),
    });
    FType('#batch-s-seats-price', '333');
    FType('#batch-s-floor-price', '120');
    await VFixture.whenStable();
    VElement.querySelector('form[aria-label="New batch of Floor"]')!.dispatchEvent(
      new Event('submit'),
    );
    await VFixture.whenStable();

    expect((VElement.querySelector('#batch-s-seats-price') as HTMLInputElement).value).toBe('333');
    expect((VElement.querySelector('#batch-s-floor-price') as HTMLInputElement).value).toBe('');
  });

  it("is read only on another organizer's published event, but not for an admin", async () => {
    const VOthers = { ...VEventMock, status: 'published' as const, organizerId: 'someone' };
    const VOrganizer = await FSetup({ event: VOthers });
    expect(VOrganizer.VElement.querySelector('form')).toBeNull();
    expect(VOrganizer.VElement.textContent).toContain('Only the organizer who created this event');
    TestBed.resetTestingModule();

    const VAdmin = await FSetup({ event: VOthers, isAdmin: true });
    expect(VAdmin.VElement.querySelector('form')).not.toBeNull();
  });
});
