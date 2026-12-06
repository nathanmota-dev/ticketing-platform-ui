import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { IAppError } from '../../core/interfaces/common/app-error';
import { IEvent } from '../../core/interfaces/event/event';
import { IEventTickets } from '../../core/interfaces/ticket/event-tickets';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CEventFacade } from '../../core/services/event-facade';
import { CTicketFacade } from '../../core/services/ticket-facade';
import { CEventOverview } from './event-overview';

const VEventMock: IEvent = {
  id: 'e1',
  name: 'Rock in Rio Warm-up',
  description: null,
  category: 'Concert',
  startsAt: '2099-07-05T21:00:00Z',
  endsAt: null,
  status: 'published',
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

const VTickets: IEventTickets = {
  eventId: 'e1',
  sections: [
    {
      sectionId: 's1',
      name: 'Floor',
      type: 'general_admission',
      capacity: 1000,
      ticketCount: 800,
      currentBatch: { number: 2, price: 180, quantity: 400, available: 180 },
      batches: [
        { number: 1, price: 150, quantity: 400, available: 0 },
        { number: 2, price: 180, quantity: 400, available: 180 },
      ],
    },
  ],
};

describe('CEventOverview', () => {
  async function FSetup({
    event = VEventMock,
    isAdmin = false,
    get = vi.fn(() => of(event)),
    cancel = vi.fn(() => of({ ...VEventMock, status: 'cancelled' })),
  }: {
    event?: IEvent;
    isAdmin?: boolean;
    get?: ReturnType<typeof vi.fn>;
    cancel?: ReturnType<typeof vi.fn>;
  } = {}) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: CAuthFacade,
          useValue: { VCurrentUser: () => ({ id: 'me' }), MHasRole: () => isAdmin },
        },
        { provide: CEventFacade, useValue: { MGet: get, MCancel: cancel } },
        { provide: CTicketFacade, useValue: { MGetAvailability: vi.fn(() => of(VTickets)) } },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: 'e1' }) } },
        },
      ],
    });
    const VNavigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const VFixture = TestBed.createComponent(CEventOverview);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const FButton = (VText: string) =>
      [...VElement.querySelectorAll('button')].find(
        (VButton) => VButton.textContent?.trim() === VText,
      ) as HTMLButtonElement | undefined;
    const FText = (VSelector: string) => VElement.querySelector(VSelector)?.textContent?.trim();
    return { VFixture, VElement, VNavigate, FButton, FText, cancel };
  }

  it('shows the tickets of the event per section and batch', async () => {
    const { VElement, FText, FButton, VNavigate } = await FSetup();

    expect(FText('h1')).toBe('Rock in Rio Warm-up');
    expect(FText('[data-testid="kpi-tickets"]')).toBe('800');
    expect(FText('[data-testid="kpi-taken"]')).toBe('620');
    expect(FText('[data-testid="kpi-available"]')).toBe('180');
    expect(VElement.querySelector('tbody')?.textContent).toContain('Batch 2');
    expect(VElement.textContent).toContain('Floor · B1 sold out');
    expect(VElement.textContent).toContain('Add batches');

    FButton('Edit')!.click();
    expect(VNavigate).toHaveBeenCalledWith(['/organizer/events', 'e1', 'edit']);
  });

  it('cancels the event after confirming, and turns read only', async () => {
    const { VFixture, VElement, FButton, cancel } = await FSetup();

    FButton('Cancel Event')!.click();
    await VFixture.whenStable();
    expect(VElement.querySelector('[role="alertdialog"]')?.textContent).toContain('Keep Event');
    FButton('Keep Event')!.click();
    await VFixture.whenStable();
    expect(cancel).not.toHaveBeenCalled();

    FButton('Cancel Event')!.click();
    await VFixture.whenStable();
    (
      VElement.querySelector('[role="alertdialog"] button[variant="danger"]') as HTMLButtonElement
    ).click();
    await VFixture.whenStable();

    expect(cancel).toHaveBeenCalledWith('e1');
    expect(VElement.querySelector('[role="alertdialog"]')).toBeNull();
    expect(VElement.textContent).toContain('This event was cancelled');
    expect(FButton('Cancel Event')).toBeUndefined();
    expect(FButton('View Details')).toBeDefined();
    expect(VElement.textContent).not.toContain('Add batches');
  });

  it('shows why cancelling failed in the dialog', async () => {
    const VError: IAppError = {
      status: 409,
      code: 'InvalidEventStatus',
      message: "The event's status doesn't allow this action.",
    };
    const { VFixture, VElement, FButton } = await FSetup({
      cancel: vi.fn(() => throwError(() => VError)),
    });
    FButton('Cancel Event')!.click();
    await VFixture.whenStable();
    (
      VElement.querySelector('[role="alertdialog"] button[variant="danger"]') as HTMLButtonElement
    ).click();
    await VFixture.whenStable();
    expect(VElement.querySelector('[role="alertdialog"] [role="alert"]')?.textContent).toContain(
      "doesn't allow",
    );
  });

  it('points a draft to its review', async () => {
    const { VElement } = await FSetup({ event: { ...VEventMock, status: 'draft' } });
    expect(VElement.textContent).toContain("buyers don't see it yet");
    expect(VElement.querySelector('a[href="/organizer/events/e1/publish"]')).not.toBeNull();
  });

  it('says the event was not found for a 404', async () => {
    const VError: IAppError = { status: 404, code: null, message: 'x' };
    const { VElement } = await FSetup({ get: vi.fn(() => throwError(() => VError)) });
    expect(VElement.querySelector('[role="alert"] p')?.textContent).toBe('Event not found.');
  });

  it("has no actions on another organizer's event, except for an admin", async () => {
    const VOthers = { ...VEventMock, organizerId: 'someone' };
    const VOrganizer = await FSetup({ event: VOthers });
    expect(VOrganizer.FButton('Edit')).toBeUndefined();
    expect(VOrganizer.FButton('Cancel Event')).toBeUndefined();
    expect(VOrganizer.VElement.textContent).not.toContain('Add batches');
    TestBed.resetTestingModule();

    const VAdmin = await FSetup({ event: VOthers, isAdmin: true });
    expect(VAdmin.FButton('Cancel Event')).toBeDefined();
  });
});
