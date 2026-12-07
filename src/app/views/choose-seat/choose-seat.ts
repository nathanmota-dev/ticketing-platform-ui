import { CurrencyPipe, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  signal,
} from '@angular/core';
import { rxResource, takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map, Subscription } from 'rxjs';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';
import { CBackLink } from '../../core/components/back-link/back-link';
import { CButton } from '../../core/components/button/button';
import { FActionErrorMessage, FLoadErrorMessage } from '../../core/erros/error-message-resolver';
import { VErrorMessages } from '../../core/erros/error-messages';
import { IAppError } from '../../core/interfaces/common/app-error';
import { ISeatChangeItem, TSeatStreamEvent } from '../../core/interfaces/ticket/seat-change';
import { ISeatTicket } from '../../core/interfaces/ticket/seat-ticket';
import { ISectionSeats } from '../../core/interfaces/ticket/section-seats';
import { ISectionTickets } from '../../core/interfaces/ticket/section-tickets';
import { CBookingFacade } from '../../core/services/booking-facade';
import { CEventFacade } from '../../core/services/event-facade';
import { CTicketFacade } from '../../core/services/ticket-facade';
import { CToastService } from '../../core/services/toast-service';
import { CWaitingQueueFacade } from '../../core/services/waiting-queue-facade';
import { CChooseSeatSkeleton } from '../../features/choose-seat/components/choose-seat-skeleton/choose-seat-skeleton';
import { CGeneralAdmissionPicker } from '../../features/choose-seat/components/general-admission-picker/general-admission-picker';
import {
  CSeatMap,
  TLiveStreamStatus,
} from '../../features/choose-seat/components/seat-map/seat-map';
import { CSelectionSummary } from '../../features/choose-seat/components/selection-summary/selection-summary';
import {
  FApplySeatChanges,
  FBuildCreateBookingRequest,
  ISelectedGeneralAdmission,
  ISelectedSeat,
  VMaxBookingTickets,
} from '../../features/choose-seat/models/seat-map';
import { CBookingSteps } from '../../shared/components/booking-steps/booking-steps';

/**
 * Step 4 of the consumer flow ("Choose Seat"): lets admitted buyers pick numbered seats on the real-time
 * SSE-backed seat map and/or quantities in general admission sections, then reserves them via `POST /api/bookings`.
 */
@Component({
  selector: 'app-choose-seat',
  imports: [
    CBackLink,
    CBookingSteps,
    CButton,
    CChooseSeatSkeleton,
    CGeneralAdmissionPicker,
    CSeatMap,
    CSelectionSummary,
    CurrencyPipe,
    DatePipe,
    HlmSkeleton,
    RouterLink,
  ],
  templateUrl: './choose-seat.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CChooseSeat {
  private readonly VEventFacade = inject(CEventFacade);
  private readonly VTicketFacade = inject(CTicketFacade);
  private readonly VBookingFacade = inject(CBookingFacade);
  private readonly VQueueFacade = inject(CWaitingQueueFacade);
  private readonly VToast = inject(CToastService);
  private readonly VRoute = inject(ActivatedRoute);
  private readonly VRouter = inject(Router);
  private readonly VTitle = inject(Title);
  private readonly VDestroyRef = inject(DestroyRef);

  private VStreamSub: Subscription | null = null;
  private VStreamEventId = '';

  protected readonly VEventId = toSignal(
    this.VRoute.paramMap.pipe(map((VParams) => VParams.get('id') ?? '')),
    { initialValue: this.VRoute.snapshot.paramMap.get('id') ?? '' },
  );
  private readonly VInitialSectionParam = toSignal(
    this.VRoute.queryParamMap.pipe(map((VParams) => VParams.get('section'))),
    { initialValue: this.VRoute.snapshot.queryParamMap.get('section') },
  );

  protected readonly VEvent = rxResource({
    params: () => this.VEventId() || undefined,
    stream: ({ params }) => this.VEventFacade.MGet(params),
  });
  protected readonly VAvailability = rxResource({
    params: () => this.VEventId() || undefined,
    stream: ({ params }) => this.VTicketFacade.MGetAvailability(params),
  });

  protected readonly VEventData = computed(() =>
    this.VEvent.hasValue() ? this.VEvent.value() : undefined,
  );
  protected readonly VAvailabilityData = computed(() =>
    this.VAvailability.hasValue() ? this.VAvailability.value() : undefined,
  );
  protected readonly VLoadError = computed(() => {
    const VError = this.VEvent.error() ?? this.VAvailability.error();
    return VError ? FLoadErrorMessage(VError, VErrorMessages.EventNotFound) : '';
  });
  protected readonly VLoading = computed(
    () => !this.VLoadError() && (!this.VEventData() || !this.VAvailabilityData()),
  );
  protected readonly VEventUnavailableReason = computed(() => {
    const VEvent = this.VEventData();
    if (!VEvent) {
      return '';
    }
    if (VEvent.status === 'cancelled') {
      return 'This event has been cancelled and tickets are no longer on sale.';
    }
    if (new Date(VEvent.startsAt).getTime() <= Date.now()) {
      return 'This event has already started. Ticket sales are closed.';
    }
    if (VEvent.status !== 'published') {
      return 'Ticket sales are not open for this event.';
    }
    return '';
  });

  protected readonly VActiveSectionId = signal<string | null>(null);
  protected readonly VSectionMaps = signal<Record<string, ISectionSeats>>({});
  protected readonly VSectionMapLoading = signal(false);
  protected readonly VSectionMapError = signal('');
  protected readonly VLiveStatus = signal<TLiveStreamStatus>('offline');

  protected readonly VSelectedSeats = signal<ISelectedSeat[]>([]);
  protected readonly VSelectedGaQuantities = signal<Record<string, number>>({});
  protected readonly VReserving = signal(false);

  protected readonly VSections = computed<ISectionTickets[]>(() => {
    const VData = this.VAvailabilityData();
    if (!VData) {
      return [];
    }
    const VMaps = this.VSectionMaps();
    return VData.sections
      .filter((VSection) => VSection.ticketCount > 0)
      .map((VSection) => VMaps[VSection.sectionId]?.section ?? VSection);
  });

  protected readonly VActiveSection = computed<ISectionTickets | null>(() => {
    const VSections = this.VSections();
    if (VSections.length === 0) {
      return null;
    }
    const VChosenId = this.VActiveSectionId();
    return VSections.find((VSection) => VSection.sectionId === VChosenId) ?? VSections[0];
  });

  protected readonly VActiveSectionMap = computed<ISectionSeats | null>(() => {
    const VSection = this.VActiveSection();
    if (!VSection || VSection.type !== 'seated') {
      return null;
    }
    return this.VSectionMaps()[VSection.sectionId] ?? null;
  });

  protected readonly VSelectedTicketIds = computed(
    () => new Set(this.VSelectedSeats().map((VSeat) => VSeat.ticketId)),
  );

  protected readonly VSelectedGaItems = computed<ISelectedGeneralAdmission[]>(() => {
    const VQuantities = this.VSelectedGaQuantities();
    const VItems: ISelectedGeneralAdmission[] = [];
    for (const VSection of this.VSections()) {
      if (VSection.type !== 'general_admission' || !VSection.currentBatch) {
        continue;
      }
      const VQty = VQuantities[VSection.sectionId] ?? 0;
      if (VQty > 0) {
        VItems.push({
          sectionId: VSection.sectionId,
          sectionName: VSection.name,
          quantity: Math.min(VQty, VSection.currentBatch.available),
          unitPrice: VSection.currentBatch.price,
          available: VSection.currentBatch.available,
        });
      }
    }
    return VItems;
  });

  protected readonly VTotalSelectedCount = computed(
    () =>
      this.VSelectedSeats().length +
      this.VSelectedGaItems().reduce((VSum, VItem) => VSum + VItem.quantity, 0),
  );
  protected readonly VRemainingCap = computed(() =>
    Math.max(0, VMaxBookingTickets - this.VTotalSelectedCount()),
  );
  protected readonly VLimitReached = computed(() => this.VRemainingCap() === 0);

  protected readonly VSelectedCountBySection = computed<Record<string, number>>(() => {
    const VCounts: Record<string, number> = {};
    for (const VSeat of this.VSelectedSeats()) {
      VCounts[VSeat.sectionId] = (VCounts[VSeat.sectionId] ?? 0) + 1;
    }
    for (const VGa of this.VSelectedGaItems()) {
      VCounts[VGa.sectionId] = (VCounts[VGa.sectionId] ?? 0) + VGa.quantity;
    }
    return VCounts;
  });

  constructor() {
    this.VDestroyRef.onDestroy(() => {
      this.VStreamSub?.unsubscribe();
    });

    effect(() => {
      const VEvent = this.VEventData();
      if (VEvent) {
        this.VTitle.setTitle(`Choose Seats · ${VEvent.name} · Ticketer`);
      }
    });

    // Pick initial section once sections arrive (query param → first available → first section).
    effect(() => {
      const VSections = this.VSections();
      if (VSections.length === 0 || this.VActiveSectionId() !== null) {
        return;
      }
      const VParam = this.VInitialSectionParam();
      const VMatch =
        (VParam ? VSections.find((VSection) => VSection.sectionId === VParam) : undefined) ??
        VSections.find((VSection) => VSection.currentBatch !== null) ??
        VSections[0];
      this.VActiveSectionId.set(VMatch.sectionId);
    });

    // Load the seat map whenever a seated section becomes active and hasn't been fetched yet.
    effect(() => {
      const VEventId = this.VEventId();
      const VSection = this.VActiveSection();
      if (!VEventId || !VSection || VSection.type !== 'seated' || this.VEventUnavailableReason()) {
        return;
      }
      if (!this.VSectionMaps()[VSection.sectionId]) {
        this.MLoadSectionMap(VEventId, VSection.sectionId, true);
      }
    });

    // Open SSE stream for published events that have at least one seated section.
    effect(() => {
      const VEvent = this.VEventData();
      const VHasSeated = this.VSections().some((VSection) => VSection.type === 'seated');
      if (!VEvent || !VHasSeated || this.VEventUnavailableReason()) {
        this.MStopStream();
        return;
      }
      if (this.VStreamEventId !== VEvent.id) {
        this.MStartStream(VEvent.id);
      }
    });
  }

  MSelectSectionTab(VSectionId: string): void {
    this.VSectionMapError.set('');
    this.VActiveSectionId.set(VSectionId);
    void this.VRouter.navigate([], {
      relativeTo: this.VRoute,
      queryParams: { section: VSectionId },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  MToggleSeat(VSeat: ISeatTicket): void {
    const VSection = this.VActiveSection();
    if (!VSection || VSeat.ticketId === null) {
      return;
    }

    const VExistingIndex = this.VSelectedSeats().findIndex(
      (VItem) => VItem.ticketId === VSeat.ticketId,
    );
    if (VExistingIndex >= 0) {
      this.VSelectedSeats.update((VList) =>
        VList.filter((VItem) => VItem.ticketId !== VSeat.ticketId),
      );
      return;
    }

    if (VSeat.status !== 'available' || VSeat.price === null) {
      return;
    }
    if (this.VLimitReached()) {
      this.VToast.MWarning(`You can reserve up to ${VMaxBookingTickets} tickets at a time.`);
      return;
    }

    this.VSelectedSeats.update((VList) => [
      ...VList,
      {
        ticketId: VSeat.ticketId!,
        seatId: VSeat.seatId,
        sectionId: VSection.sectionId,
        sectionName: VSection.name,
        row: VSeat.row,
        number: VSeat.number,
        price: VSeat.price!,
      },
    ]);
  }

  MSetGaQuantity(VSectionId: string, VQuantity: number): void {
    this.VSelectedGaQuantities.update((VCurrent) => {
      const VNext = { ...VCurrent };
      if (VQuantity <= 0) {
        delete VNext[VSectionId];
      } else {
        VNext[VSectionId] = VQuantity;
      }
      return VNext;
    });
  }

  MRemoveSeat(VTicketId: string): void {
    this.VSelectedSeats.update((VList) => VList.filter((VItem) => VItem.ticketId !== VTicketId));
  }

  MRemoveGa(VSectionId: string): void {
    this.MSetGaQuantity(VSectionId, 0);
  }

  MReloadPage(): void {
    this.VEvent.reload();
    this.VAvailability.reload();
  }

  MRetrySectionMap(): void {
    const VSection = this.VActiveSection();
    if (VSection && VSection.type === 'seated') {
      this.MLoadSectionMap(this.VEventId(), VSection.sectionId, true);
    }
  }

  MReserve(): void {
    if (this.VReserving() || this.VTotalSelectedCount() === 0) {
      return;
    }
    const VRequest = FBuildCreateBookingRequest(
      this.VEventId(),
      this.VSelectedSeats(),
      this.VSelectedGaItems(),
    );

    this.VReserving.set(true);
    this.VBookingFacade
      .MReserve(VRequest)
      .pipe(takeUntilDestroyed(this.VDestroyRef))
      .subscribe({
        next: (VBooking) => {
          this.VReserving.set(false);
          void this.VRouter.navigate(['/bookings', VBooking.id, 'checkout']);
        },
        error: (VError: IAppError) => {
          this.VReserving.set(false);
          if (VError.code === 'WaitingQueuePassRequired') {
            this.VQueueFacade.MClear();
            this.VToast.MWarning('Your turn expired. Returning to the waiting line.');
            const VSection = this.VActiveSectionId();
            void this.VRouter.navigate(['/events', this.VEventId(), 'queue'], {
              queryParams: VSection ? { section: VSection } : {},
            });
            return;
          }
          if (VError.code === 'TicketsUnavailable') {
            this.MResyncLoadedMaps();
          }
        },
      });
  }

  private MLoadSectionMap(VEventId: string, VSectionId: string, VShowLoading: boolean): void {
    if (VShowLoading) {
      this.VSectionMapLoading.set(true);
    }
    this.VSectionMapError.set('');

    this.VTicketFacade
      .MGetSectionSeats(VEventId, VSectionId)
      .pipe(takeUntilDestroyed(this.VDestroyRef))
      .subscribe({
        next: (VSectionSeats) => {
          this.VSectionMapLoading.set(false);
          this.VSectionMaps.update((VMaps) => ({ ...VMaps, [VSectionId]: VSectionSeats }));
          this.MPruneUnavailableSelectedSeats(VSectionSeats);
        },
        error: (VError: IAppError) => {
          this.VSectionMapLoading.set(false);
          this.VSectionMapError.set(FActionErrorMessage(VError));
        },
      });
  }

  private MStartStream(VEventId: string): void {
    this.MStopStream();
    this.VStreamEventId = VEventId;
    this.VStreamSub = this.VTicketFacade.MStreamSeatChanges(VEventId).subscribe((VEvent) =>
      this.MHandleStreamEvent(VEventId, VEvent),
    );
  }

  private MStopStream(): void {
    this.VStreamSub?.unsubscribe();
    this.VStreamSub = null;
    this.VStreamEventId = '';
    this.VLiveStatus.set('offline');
  }

  private MHandleStreamEvent(VEventId: string, VEvent: TSeatStreamEvent): void {
    switch (VEvent.type) {
      case 'ready':
        this.VLiveStatus.set('live');
        this.MResyncLoadedMaps(VEventId);
        break;
      case 'seats':
        this.VLiveStatus.set('live');
        this.MApplyStreamSeats(VEvent.change.seats);
        break;
      case 'resync':
        this.VLiveStatus.set('live');
        this.MResyncLoadedMaps(VEventId);
        break;
      case 'heartbeat':
        this.VLiveStatus.set('live');
        break;
      case 'reconnecting':
        this.VLiveStatus.set('reconnecting');
        break;
    }
  }

  private MApplyStreamSeats(VChanges: readonly ISeatChangeItem[]): void {
    const VUpdatedSections: ISectionSeats[] = [];
    this.VSectionMaps.update((VMaps) => {
      let VChanged = false;
      const VNext: Record<string, ISectionSeats> = { ...VMaps };
      for (const [VSectionId, VMap] of Object.entries(VMaps)) {
        const VApplied = FApplySeatChanges(VMap, VChanges);
        if (VApplied !== VMap) {
          VNext[VSectionId] = VApplied;
          VUpdatedSections.push(VApplied);
          VChanged = true;
        }
      }
      return VChanged ? VNext : VMaps;
    });

    if (this.VReserving()) {
      return;
    }

    for (const VUpdated of VUpdatedSections) {
      this.MPruneUnavailableSelectedSeats(VUpdated);
    }
  }

  private MResyncLoadedMaps(VEventId = this.VEventId()): void {
    const VLoadedIds = new Set(Object.keys(this.VSectionMaps()));
    const VActive = this.VActiveSection();
    if (VActive && VActive.type === 'seated') {
      VLoadedIds.add(VActive.sectionId);
    }
    for (const VSectionId of VLoadedIds) {
      this.MLoadSectionMap(VEventId, VSectionId, false);
    }
    this.VAvailability.reload();
  }

  private MPruneUnavailableSelectedSeats(VSectionSeats: ISectionSeats): void {
    const VSeatStatusByTicket = new Map<string, ISeatTicket['status']>();
    for (const VSeat of VSectionSeats.seats) {
      if (VSeat.ticketId !== null) {
        VSeatStatusByTicket.set(VSeat.ticketId, VSeat.status);
      }
    }

    const VRemoved: ISelectedSeat[] = [];
    this.VSelectedSeats.update((VList) =>
      VList.filter((VItem) => {
        if (VItem.sectionId !== VSectionSeats.section.sectionId) {
          return true;
        }
        const VStatus = VSeatStatusByTicket.get(VItem.ticketId);
        if (VStatus !== 'available') {
          VRemoved.push(VItem);
          return false;
        }
        return true;
      }),
    );

    if (VRemoved.length === 1) {
      const VFirst = VRemoved[0];
      this.VToast.MWarning(
        `Row ${VFirst.row}, Seat ${VFirst.number} was just taken by another buyer.`,
      );
    } else if (VRemoved.length > 1) {
      this.VToast.MWarning(
        `${VRemoved.length} of your selected seats are no longer available and were removed.`,
      );
    }
  }
}
