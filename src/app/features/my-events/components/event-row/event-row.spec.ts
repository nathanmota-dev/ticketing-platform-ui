import { TestBed } from '@angular/core/testing';
import { IEventSummary } from '../../../../core/interfaces/event/event-summary';
import { CEventRow } from './event-row';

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

describe('CEventRow', () => {
  async function FSetup(VEvent: IEventSummary) {
    const VFixture = TestBed.createComponent(CEventRow);
    VFixture.componentRef.setInput('event', VEvent);
    await VFixture.whenStable();
    return { VFixture, VElement: VFixture.nativeElement as HTMLElement };
  }

  it('shows the event, where it happens and a placeholder without a flyer', async () => {
    const { VElement } = await FSetup(VEventMock);
    expect(VElement.querySelector('h3')?.textContent?.trim()).toBe('Rock in Rio Warm-up');
    expect(VElement.textContent).toContain('Jeunesse Arena, Rio de Janeiro');
    expect(VElement.querySelector('[data-testid="event-row-placeholder"]')).not.toBeNull();
  });

  it.each([
    ['draft', 'Draft', 'Continue'],
    ['published', 'Published', 'Manage'],
    ['cancelled', 'Cancelled', 'View'],
  ] as const)('shows a %s event with its badge and action', async (VStatus, VBadge, VAction) => {
    const { VElement } = await FSetup({ ...VEventMock, status: VStatus });
    expect(VElement.querySelector('app-badge')?.textContent?.trim()).toBe(VBadge);
    expect(VElement.querySelector('button')?.textContent?.trim()).toBe(VAction);
  });

  it('emits open from its action', async () => {
    const { VFixture, VElement } = await FSetup(VEventMock);
    const VOpen = vi.fn();
    VFixture.componentInstance.VOpen.subscribe(VOpen);
    (VElement.querySelector('button') as HTMLButtonElement).click();
    expect(VOpen).toHaveBeenCalledOnce();
  });
});
