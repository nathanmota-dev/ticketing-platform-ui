import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { IBooking } from '../interfaces/booking/booking';
import { ICreateBookingRequest } from '../interfaces/booking/create-booking-request';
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
