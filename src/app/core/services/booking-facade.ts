import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { IBooking } from '../interfaces/booking/booking';
import { ICreateBookingRequest } from '../interfaces/booking/create-booking-request';
import { CBookingHttpService } from './booking-http-service';
import { CToastService } from './toast-service';

/** What consumer views use to reserve tickets and read back a pending booking. */
@Injectable({ providedIn: 'root' })
export class CBookingFacade {
  private readonly VBookingHttp = inject(CBookingHttpService);
  private readonly VToast = inject(CToastService);

  private readonly VLastBookingState = signal<IBooking | null>(null);

  /** Cached booking from the most recent reserve or fetch, for instant transitions into checkout. */
  readonly VLastBooking = this.VLastBookingState.asReadonly();

  /** Reserves up to 10 tickets of one published event for 10 minutes. */
  MReserve(VRequest: ICreateBookingRequest): Observable<IBooking> {
    return this.VBookingHttp.MReserve(VRequest).pipe(
      tap({
        next: (VBooking) => {
          this.VLastBookingState.set(VBooking);
          this.VToast.MSuccess('Seats reserved! Complete checkout before the timer ends.');
        },
        error: (VError) => this.VToast.MFromActionError(VError),
      }),
    );
  }

  /** Fetches a booking and its items by id. */
  MGetById(VBookingId: string): Observable<IBooking> {
    return this.VBookingHttp.MGetById(VBookingId).pipe(
      tap((VBooking) => this.VLastBookingState.set(VBooking)),
    );
  }

  /** Clears the cached booking. */
  MClearLastBooking(): void {
    this.VLastBookingState.set(null);
  }
}
