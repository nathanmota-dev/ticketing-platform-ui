import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { IAppError } from '../../core/interfaces/common/app-error';
import { IEventSummary } from '../../core/interfaces/event/event-summary';
import { CEventFacade } from '../../core/services/event-facade';
import { CMyEvents } from './my-events';

const VEventMock: IEventSummary = {
  id: 'e1',
  name: 'Rock in Rio Warm-up',
  category: 'Concert',
  startsAt: '2027-07-05T21:00:00Z',
  endsAt: null,
  status: 'draft',
  organizerId: 'u1',
  venue: {
    id: 'v1',
    name: 'Jeunesse Arena',
    city: 'Rio de Janeiro',
    state: 'RJ',
    country: 'Brasil',
  },
  flyerUrl: null,
};

describe('CMyEvents', () => {
  async function FSetup(
    VListMine = vi.fn(() => of({ items: [VEventMock], page: 1, pageSize: 20, total: 1 })),
  ) {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: CEventFacade, useValue: { MListMine: VListMine } }],
    });
    const VNavigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const VFixture = TestBed.createComponent(CMyEvents);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const FButton = (VText: string) =>
      Array.from(VElement.querySelectorAll('button')).find(
        (VButton) => VButton.textContent?.trim() === VText,
      ) as HTMLButtonElement;
    return { VFixture, VElement, VListMine, VNavigate, FButton };
  }

  it("lists the organizer's events", async () => {
    const { VElement, VListMine } = await FSetup();
    expect(VListMine).toHaveBeenCalledWith({ status: null, page: 1, pageSize: 20 });
    expect(VElement.querySelectorAll('app-event-row').length).toBe(1);
    expect(VElement.textContent).toContain('Rock in Rio Warm-up');
  });

  it('filters by status', async () => {
    const { VFixture, VListMine, FButton } = await FSetup();
    FButton('Published').click();
    await VFixture.whenStable();
    expect(VListMine).toHaveBeenLastCalledWith({ status: 'published', page: 1, pageSize: 20 });
    expect(FButton('Published').getAttribute('aria-pressed')).toBe('true');
  });

  it('opens an event and the new event form', async () => {
    const { VNavigate, FButton } = await FSetup();
    FButton('Continue').click();
    expect(VNavigate).toHaveBeenCalledWith(['/organizer/events', 'e1', 'edit']);
    FButton('New Event').click();
    expect(VNavigate).toHaveBeenCalledWith(['/organizer/events/new']);
  });

  it('invites to create the first event when there are none', async () => {
    const { VElement } = await FSetup(
      vi.fn(() => of({ items: [], page: 1, pageSize: 20, total: 0 })),
    );
    expect(VElement.textContent).toContain('Your first event starts here.');
  });

  it('shows the error with a way to try again', async () => {
    const VError: IAppError = {
      status: 0,
      code: null,
      message: 'Something went wrong. Please try again.',
    };
    const { VElement } = await FSetup(vi.fn(() => throwError(() => VError)));
    expect(VElement.querySelector('[role="alert"]')?.textContent).toContain(VError.message);
    expect(VElement.textContent).toContain('Try again');
  });
});
