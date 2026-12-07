import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { IBooking } from '../interfaces/booking/booking';
import { IBookingQuery } from '../interfaces/booking/booking-query';
import { IBookingSummary } from '../interfaces/booking/booking-summary';
import { ICheckoutResponse } from '../interfaces/booking/checkout-response';
import { ICreateBookingRequest } from '../interfaces/booking/create-booking-request';
import { IPagedResponse } from '../interfaces/common/paged-response';
import { CBookingHttpService } from './booking-http-service';
import { CToastService } from './toast-service';

/** What consumer views use to reserve tickets, pay, cancel, and inspect bookings. */
@Injectable({ providedIn: 'root' })
export class CBookingFacade {
  private readonly VBookingHttp = inject(CBookingHttpService);
  private readonly VToast = inject(CToastService);

  private readonly VLastBookingState = signal<IBooking | null>(null);

  /** Cached booking from the most recent reserve, fetch, or cancel, for instant transitions. */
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

  /** Starts or resumes Stripe checkout for a pending booking (idempotent). */
  MCheckout(VBookingId: string): Observable<ICheckoutResponse> {
    return this.VBookingHttp.MCheckout(VBookingId);
  }

  /** Cancels a pending booking, cancelling its Stripe PaymentIntent and releasing seats. */
  MCancel(VBookingId: string): Observable<IBooking> {
    return this.VBookingHttp.MCancel(VBookingId).pipe(
      tap({
        next: (VBooking) => {
          this.VLastBookingState.set(VBooking);
          this.VToast.MSuccess('Reservation cancelled and seats released.');
        },
        error: (VError) => this.VToast.MFromActionError(VError),
      }),
    );
  }

  /** Lists the logged-in user's bookings, newest first, optionally filtered by status. */
  MListMine(VQuery?: IBookingQuery): Observable<IPagedResponse<IBookingSummary>> {
    return this.VBookingHttp.MListMine(VQuery);
  }

  /** Clears the cached booking. */
  MClearLastBooking(): void {
    this.VLastBookingState.set(null);
  }
}
