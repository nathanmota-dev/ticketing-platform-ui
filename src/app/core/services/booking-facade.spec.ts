import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { IBooking } from '../interfaces/booking/booking';
import { IBookingSummary } from '../interfaces/booking/booking-summary';
import { ICheckoutResponse } from '../interfaces/booking/checkout-response';
import { ICreateBookingRequest } from '../interfaces/booking/create-booking-request';
import { IPagedResponse } from '../interfaces/common/paged-response';
import { CBookingFacade } from './booking-facade';
import { CToastService } from './toast-service';

const VSampleBooking: IBooking = {
  id: 'booking-1',
  eventId: 'event-1',
  eventName: 'Taylor Swift: The Eras Tour',
  eventStartsAt: '2027-03-22T23:00:00Z',
  status: 'pending',
  totalAmount: 560,
  expiresAt: '2027-03-22T20:10:00Z',
  confirmedAt: null,
  createdAt: '2027-03-22T20:00:00Z',
  items: [
    {
      ticketId: 't-1',
      sectionId: 'sec-1',
      sectionName: 'Lower Seats',
      seatId: 'seat-1',
      row: 'D',
      seatNumber: 8,
      price: 280,
    },
    {
      ticketId: 't-2',
      sectionId: 'sec-1',
      sectionName: 'Lower Seats',
      seatId: 'seat-2',
      row: 'D',
      seatNumber: 9,
      price: 280,
    },
  ],
};

const VSampleCheckout: ICheckoutResponse = {
  paymentId: 'pay-1',
  clientSecret: 'pi_123_secret_456',
  publishableKey: 'pk_test_123',
  amount: 560,
  currency: 'brl',
  expiresAt: '2027-03-22T20:10:00Z',
};

const VSampleSummary: IBookingSummary = {
  id: 'booking-1',
  eventId: 'event-1',
  eventName: 'Taylor Swift: The Eras Tour',
  eventStartsAt: '2027-03-22T23:00:00Z',
  status: 'confirmed',
  totalAmount: 560,
  ticketCount: 2,
  expiresAt: '2027-03-22T20:10:00Z',
  confirmedAt: '2027-03-22T20:02:00Z',
  createdAt: '2027-03-22T20:00:00Z',
};

describe('CBookingFacade', () => {
  function FSetup() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const VToast = TestBed.inject(CToastService);
    return {
      VFacade: TestBed.inject(CBookingFacade),
      VHttp: TestBed.inject(HttpTestingController),
      VSuccessToast: vi.spyOn(VToast, 'MSuccess').mockReturnValue('ok'),
      VActionError: vi.spyOn(VToast, 'MFromActionError').mockReturnValue('err'),
    };
  }

  it('reserves tickets, caches the booking and shows a success toast', async () => {
    const { VFacade, VHttp, VSuccessToast } = FSetup();
    const VBody: ICreateBookingRequest = {
      eventId: 'event-1',
      ticketIds: ['t-1', 't-2'],
      generalAdmission: [],
    };

    const VReserve = firstValueFrom(VFacade.MReserve(VBody));
    const VRequest = VHttp.expectOne({
      method: 'POST',
      url: VEnvironment.ApiEndpoint.BookingEndpoint.Create,
    });
    expect(VRequest.request.body).toEqual(VBody);
    VRequest.flush(VSampleBooking, { status: 201, statusText: 'Created' });

    expect(await VReserve).toEqual(VSampleBooking);
    expect(VFacade.VLastBooking()).toEqual(VSampleBooking);
    expect(VSuccessToast).toHaveBeenCalledOnce();
    VHttp.verify();
  });

  it('fetches a booking by id and updates the cached booking', async () => {
    const { VFacade, VHttp } = FSetup();
    const VGet = firstValueFrom(VFacade.MGetById('booking-1'));

    VHttp.expectOne({
      method: 'GET',
      url: `${VEnvironment.UrlBack}/bookings/booking-1`,
    }).flush(VSampleBooking);

    expect(await VGet).toEqual(VSampleBooking);
    expect(VFacade.VLastBooking()).toEqual(VSampleBooking);
    VHttp.verify();
  });

  it('starts checkout for a booking via POST /api/bookings/{id}/checkout', async () => {
    const { VFacade, VHttp } = FSetup();
    const VCheckout = firstValueFrom(VFacade.MCheckout('booking-1'));

    VHttp.expectOne({
      method: 'POST',
      url: `${VEnvironment.UrlBack}/bookings/booking-1/checkout`,
    }).flush(VSampleCheckout);

    expect(await VCheckout).toEqual(VSampleCheckout);
    VHttp.verify();
  });

  it('cancels a booking, caches the cancelled booking and shows a success toast', async () => {
    const { VFacade, VHttp, VSuccessToast } = FSetup();
    const VCancelled: IBooking = { ...VSampleBooking, status: 'cancelled' };
    const VCancel = firstValueFrom(VFacade.MCancel('booking-1'));

    VHttp.expectOne({
      method: 'POST',
      url: `${VEnvironment.UrlBack}/bookings/booking-1/cancel`,
    }).flush(VCancelled);

    expect(await VCancel).toEqual(VCancelled);
    expect(VFacade.VLastBooking()).toEqual(VCancelled);
    expect(VSuccessToast).toHaveBeenCalledOnce();
    VHttp.verify();
  });

  it('surfaces cancel errors through the toast service', async () => {
    const { VFacade, VHttp, VActionError } = FSetup();
    const VCancel = firstValueFrom(VFacade.MCancel('booking-1'));

    VHttp.expectOne(`${VEnvironment.UrlBack}/bookings/booking-1/cancel`).flush(
      { code: 'PaymentInProgress', message: '' },
      { status: 409, statusText: 'Conflict' },
    );

    await expect(VCancel).rejects.toBeTruthy();
    expect(VActionError).toHaveBeenCalledOnce();
    VHttp.verify();
  });

  it('lists the logged-in user bookings with optional status and pagination params', async () => {
    const { VFacade, VHttp } = FSetup();
    const VPage: IPagedResponse<IBookingSummary> = {
      items: [VSampleSummary],
      page: 2,
      pageSize: 20,
      total: 21,
    };

    const VList = firstValueFrom(
      VFacade.MListMine({ status: 'confirmed', page: 2, pageSize: 20 }),
    );
    const VRequest = VHttp.expectOne(
      (VReq) =>
        VReq.method === 'GET' &&
        VReq.url === VEnvironment.ApiEndpoint.BookingEndpoint.Mine &&
        VReq.params.get('status') === 'confirmed' &&
        VReq.params.get('page') === '2' &&
        VReq.params.get('pageSize') === '20',
    );
    VRequest.flush(VPage);

    expect(await VList).toEqual(VPage);
    VHttp.verify();
  });

  it('surfaces reserve action errors through the toast service', async () => {
    const { VFacade, VHttp, VActionError } = FSetup();
    const VPromise = firstValueFrom(
      VFacade.MReserve({ eventId: 'event-1', ticketIds: ['t-1'], generalAdmission: [] }),
    );

    VHttp.expectOne(VEnvironment.ApiEndpoint.BookingEndpoint.Create).flush(
      { code: 'TicketsUnavailable', message: '' },
      { status: 409, statusText: 'Conflict' },
    );

    await expect(VPromise).rejects.toBeTruthy();
    expect(VActionError).toHaveBeenCalledOnce();
  });
});
