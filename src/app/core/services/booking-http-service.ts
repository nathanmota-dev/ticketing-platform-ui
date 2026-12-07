import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { IBooking } from '../interfaces/booking/booking';
import { IBookingQuery } from '../interfaces/booking/booking-query';
import { IBookingSummary } from '../interfaces/booking/booking-summary';
import { ICheckoutResponse } from '../interfaces/booking/checkout-response';
import { ICreateBookingRequest } from '../interfaces/booking/create-booking-request';
import { IPagedResponse } from '../interfaces/common/paged-response';
import { FResolveUrl, FToHttpParams } from '../utils/http-utils';

/** HTTP calls of `/api/bookings`. Every call requires a logged-in session. */
@Injectable({ providedIn: 'root' })
export class CBookingHttpService {
  private readonly VHttp = inject(HttpClient);
  private readonly VEndpoint = VEnvironment.ApiEndpoint.BookingEndpoint;

  MReserve(VRequest: ICreateBookingRequest): Observable<IBooking> {
    return this.VHttp.post<IBooking>(this.VEndpoint.Create, VRequest);
  }

  MGetById(VBookingId: string): Observable<IBooking> {
    return this.VHttp.get<IBooking>(FResolveUrl(this.VEndpoint.Get, { id: VBookingId }));
  }

  MCheckout(VBookingId: string): Observable<ICheckoutResponse> {
    return this.VHttp.post<ICheckoutResponse>(
      FResolveUrl(this.VEndpoint.Checkout, { id: VBookingId }),
      {},
    );
  }

  MCancel(VBookingId: string): Observable<IBooking> {
    return this.VHttp.post<IBooking>(FResolveUrl(this.VEndpoint.Cancel, { id: VBookingId }), {});
  }

  MListMine(VQuery?: IBookingQuery): Observable<IPagedResponse<IBookingSummary>> {
    return this.VHttp.get<IPagedResponse<IBookingSummary>>(this.VEndpoint.Mine, {
      params: FToHttpParams(VQuery),
    });
  }
}
