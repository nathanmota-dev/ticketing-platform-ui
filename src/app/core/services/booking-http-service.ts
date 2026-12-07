import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { VEnvironment } from '../enviroments/environment';
import { IBooking } from '../interfaces/booking/booking';
import { ICreateBookingRequest } from '../interfaces/booking/create-booking-request';
import { FResolveUrl } from '../utils/http-utils';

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
}
