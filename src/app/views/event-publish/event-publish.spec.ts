import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { IAppError } from '../../core/interfaces/common/app-error';
import { IEvent } from '../../core/interfaces/event/event';
import { IEventTickets } from '../../core/interfaces/ticket/event-tickets';
import { CEventFacade } from '../../core/services/event-facade';
import { CTicketFacade } from '../../core/services/ticket-facade';
import { CEventPublish } from './event-publish';

const VEventMock: IEvent = {
  id: 'e1',
  name: 'Rock in Rio Warm-up',
  description: 'A night of rock.',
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

function FTickets(VTicketCount: number): IEventTickets {
  return {
    eventId: 'e1',
    sections: [
      {
        sectionId: 's1',
        name: 'Floor',
        type: 'general_admission',
        capacity: 1000,
        ticketCount: VTicketCount,
        currentBatch: null,
        batches: VTicketCount
          ? [{ number: 1, price: 120, quantity: VTicketCount, available: VTicketCount }]
          : [],
      },
    ],
  };
}

describe('CEventPublish', () => {
  async function FSetup({
    event = VEventMock,
    get = vi.fn(() => of(event)),
    tickets = FTickets(400),
    publish = vi.fn(() => of({ ...VEventMock, status: 'published' })),
  }: {
    event?: IEvent;
    get?: ReturnType<typeof vi.fn>;
    tickets?: IEventTickets;
    publish?: ReturnType<typeof vi.fn>;
  } = {}) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: CEventFacade, useValue: { MGet: get, MPublish: publish } },
        { provide: CTicketFacade, useValue: { MGetAvailability: vi.fn(() => of(tickets)) } },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: 'e1' }) } },
        },
      ],
    });
    const VRouter = TestBed.inject(Router);
    const VNavigate = vi.spyOn(VRouter, 'navigate').mockResolvedValue(true);
    const VNavigateByUrl = vi.spyOn(VRouter, 'navigateByUrl').mockResolvedValue(true);
    const VFixture = TestBed.createComponent(CEventPublish);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const FButton = (VText: string) =>
      [...VElement.querySelectorAll('button')].find(
        (VButton) => VButton.textContent?.trim() === VText,
      ) as HTMLButtonElement;
    return { VFixture, VElement, VNavigate, VNavigateByUrl, FButton, publish };
  }

  it('reviews the event and publishes it, once', async () => {
    const { VFixture, VElement, VNavigate, FButton, publish } = await FSetup();

    expect(VElement.textContent).toContain('Rock in Rio Warm-up');
    expect(VElement.textContent).toContain('A night of rock.');
    expect(VElement.querySelector('app-publish-checklist h2')?.textContent?.trim()).toBe(
      'Ready to publish',
    );
    FButton('Publish Event').click();
    FButton('Publish Event').click();
    await VFixture.whenStable();

    expect(publish).toHaveBeenCalledTimes(1);
    expect(VNavigate).toHaveBeenCalledWith(['/organizer/events', 'e1']);
  });

  it("can't publish without tickets", async () => {
    const { VElement, FButton, publish } = await FSetup({ tickets: FTickets(0) });
    expect(VElement.querySelector('app-publish-checklist h2')?.textContent?.trim()).toBe(
      'Not ready yet',
    );
    expect(FButton('Publish Event').disabled).toBe(true);
    FButton('Publish Event').click();
    expect(publish).not.toHaveBeenCalled();
  });

  it('shows why publishing failed', async () => {
    const VError: IAppError = {
      status: 409,
      code: 'EventAlreadyStarted',
      message: 'The event has already started.',
    };
    const { VFixture, VElement, FButton } = await FSetup({
      publish: vi.fn(() => throwError(() => VError)),
    });
    FButton('Publish Event').click();
    await VFixture.whenStable();
    expect(VElement.querySelector('app-publish-checklist [role="alert"]')?.textContent).toContain(
      'already started',
    );
  });

  it('keeps the draft, and sends an event that is not a draft to its page', async () => {
    const VDraft = await FSetup();
    VDraft.FButton('Keep as Draft').click();
    expect(VDraft.VNavigateByUrl).toHaveBeenCalledWith('/organizer/events');
    TestBed.resetTestingModule();

    const VPublished = await FSetup({ event: { ...VEventMock, status: 'published' } });
    expect(VPublished.VNavigate).toHaveBeenCalledWith(['/organizer/events', 'e1'], {
      replaceUrl: true,
    });
  });

  it('says the event was not found for a 404', async () => {
    const VError: IAppError = { status: 404, code: null, message: 'x' };
    const { VElement } = await FSetup({ get: vi.fn(() => throwError(() => VError)) });
    expect(VElement.querySelector('[role="alert"] p')?.textContent).toBe('Event not found.');
  });
});
