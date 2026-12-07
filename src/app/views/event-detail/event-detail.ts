import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { CBackLink } from '../../core/components/back-link/back-link';
import { CBadge } from '../../core/components/badge/badge';
import { CButton } from '../../core/components/button/button';
import { FLoadErrorMessage } from '../../core/erros/error-message-resolver';
import { VErrorMessages } from '../../core/erros/error-messages';
import { VLoginPath } from '../../core/guards/auth-redirect';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CEventFacade } from '../../core/services/event-facade';
import { CTicketFacade } from '../../core/services/ticket-facade';
import { CVenueFacade } from '../../core/services/venue-facade';
import { CBookingSteps } from '../../shared/components/booking-steps/booking-steps';
import { CEventDetailSkeleton } from '../../features/event-detail/components/event-detail-skeleton/event-detail-skeleton';
import { CSectionCard } from '../../features/event-detail/components/section-card/section-card';
import {
  FBuildDirectionsUrl,
  FToSectionOffers,
  ISectionOffer,
} from '../../features/event-detail/models/section-offer';

/**
 * Public event page (`/events/:id`), step 1 of the consumer flow ("Choose Section"):
 * shows the event details, flyer, venue location and available ticket sections/batches.
 */
@Component({
  selector: 'app-event-detail',
  imports: [
    CBackLink,
    CBadge,
    CBookingSteps,
    CButton,
    CEventDetailSkeleton,
    CSectionCard,
    DatePipe,
    RouterLink,
  ],
  templateUrl: './event-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CEventDetail {
  private readonly VEventFacade = inject(CEventFacade);
  private readonly VTicketFacade = inject(CTicketFacade);
  private readonly VVenueFacade = inject(CVenueFacade);
  private readonly VAuth = inject(CAuthFacade);
  private readonly VRoute = inject(ActivatedRoute);
  private readonly VRouter = inject(Router);
  private readonly VTitle = inject(Title);

  protected readonly VEventId = toSignal(
    this.VRoute.paramMap.pipe(map((VParams) => VParams.get('id') ?? '')),
    { initialValue: this.VRoute.snapshot.paramMap.get('id') ?? '' },
  );

  protected readonly VEvent = rxResource({
    params: () => this.VEventId() || undefined,
    stream: ({ params }) => this.VEventFacade.MGet(params),
  });
  protected readonly VTickets = rxResource({
    params: () => this.VEventId() || undefined,
    stream: ({ params }) => this.VTicketFacade.MGetAvailability(params),
  });
  protected readonly VVenue = rxResource({
    params: () => this.VEventData()?.venue.id,
    stream: ({ params }) => this.VVenueFacade.MGet(params),
  });

  /** `value()` throws when the load failed, so the template reads from these computed accessors. */
  protected readonly VEventData = computed(() =>
    this.VEvent.hasValue() ? this.VEvent.value() : undefined,
  );
  protected readonly VTicketsData = computed(() =>
    this.VTickets.hasValue() ? this.VTickets.value() : undefined,
  );
  protected readonly VVenueData = computed(() =>
    this.VVenue.hasValue() ? this.VVenue.value() : undefined,
  );

  protected readonly VLoadError = computed(() => {
    const VError = this.VEvent.error() ?? this.VTickets.error();
    return VError ? FLoadErrorMessage(VError, VErrorMessages.EventNotFound) : '';
  });
  protected readonly VLoading = computed(
    () => !this.VLoadError() && (!this.VEventData() || !this.VTicketsData()),
  );
  protected readonly VIsCancelled = computed(() => this.VEventData()?.status === 'cancelled');
  protected readonly VHasStarted = computed(() => {
    const VStartsAt = this.VEventData()?.startsAt;
    return VStartsAt ? new Date(VStartsAt).getTime() <= Date.now() : false;
  });
  protected readonly VCanBuy = computed(
    () =>
      this.VEventData()?.status === 'published' && !this.VIsCancelled() && !this.VHasStarted(),
  );
  protected readonly VOffers = computed(() => {
    const VTickets = this.VTicketsData();
    return VTickets ? FToSectionOffers(VTickets, this.VCanBuy()) : [];
  });
  protected readonly VDirectionsUrl = computed(() => {
    const VEvent = this.VEventData();
    if (!VEvent) {
      return '';
    }
    return FBuildDirectionsUrl(
      VEvent.venue.name,
      this.VVenueData()?.address ?? null,
      VEvent.venue.city,
      VEvent.venue.state,
      VEvent.venue.country,
    );
  });

  constructor() {
    effect(() => {
      const VEvent = this.VEventData();
      if (VEvent) {
        this.VTitle.setTitle(`${VEvent.name} · Ticketer`);
      }
    });
  }

  MSelectSection(VOffer: ISectionOffer): void {
    if (VOffer.disabled) {
      return;
    }
    const VSeatsPath = `/events/${this.VEventId()}/seats`;
    if (!this.VAuth.VIsAuthenticated()) {
      void this.VRouter.navigate([VLoginPath], {
        queryParams: {
          returnUrl: `${VSeatsPath}?section=${encodeURIComponent(VOffer.sectionId)}`,
        },
      });
      return;
    }
    void this.VRouter.navigate([VSeatsPath], {
      queryParams: { section: VOffer.sectionId },
    });
  }

  MReload(): void {
    this.VEvent.reload();
    this.VTickets.reload();
  }
}
