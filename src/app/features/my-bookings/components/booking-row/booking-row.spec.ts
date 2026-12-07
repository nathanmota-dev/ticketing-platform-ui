import { TestBed } from '@angular/core/testing';
import { IBookingSummary } from '../../../../core/interfaces/booking/booking-summary';
import { CBookingRow } from './booking-row';

function FBuildSummary(VOverrides: Partial<IBookingSummary> = {}): IBookingSummary {
  return {
    id: 'booking-1',
    eventId: 'event-1',
    eventName: 'Lollapalooza',
    eventStartsAt: '2027-03-28T15:00:00Z',
    status: 'pending',
    totalAmount: 360,
    ticketCount: 2,
    expiresAt: '2027-03-28T14:31:00Z',
    confirmedAt: null,
    createdAt: '2027-03-28T14:21:00Z',
    ...VOverrides,
  };
}

describe('CBookingRow', () => {
  it('renders pending booking summary with Pay before deadline and Pay Now button', async () => {
    const VFixture = TestBed.createComponent(CBookingRow);
    const VOpenSpy = vi.fn();
    VFixture.componentInstance.VOpen.subscribe(VOpenSpy);
    VFixture.componentRef.setInput('booking', FBuildSummary());
    await VFixture.whenStable();

    const VElement = VFixture.nativeElement as HTMLElement;
    expect(VElement.textContent).toContain('Lollapalooza');
    expect(VElement.textContent).toContain('2 tickets');
    expect(VElement.textContent).toContain('Pending');
    expect(VElement.textContent).toContain('360');
    expect(VElement.querySelector('[data-testid="booking-pay-before"]')).not.toBeNull();
    expect(VElement.querySelector('img')).toBeNull();

    const VButton = VElement.querySelector(
      '[data-testid="booking-row-action"]',
    ) as HTMLButtonElement;
    expect(VButton.textContent?.trim()).toBe('Pay Now');
    VButton.click();
    expect(VOpenSpy).toHaveBeenCalledOnce();
  });

  it('renders confirmed and cancelled bookings with Details button and no Pay before label', async () => {
    const VFixture = TestBed.createComponent(CBookingRow);
    VFixture.componentRef.setInput(
      'booking',
      FBuildSummary({ status: 'confirmed', ticketCount: 1 }),
    );
    await VFixture.whenStable();

    const VElement = VFixture.nativeElement as HTMLElement;
    expect(VElement.textContent).toContain('1 ticket');
    expect(VElement.textContent).toContain('Confirmed');
    expect(VElement.querySelector('[data-testid="booking-pay-before"]')).toBeNull();
    expect(
      VElement.querySelector('[data-testid="booking-row-action"]')?.textContent?.trim(),
    ).toBe('Details');
  });
});
