import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { CBackLink } from '../../core/components/back-link/back-link';
import { CButton } from '../../core/components/button/button';
import { CCard } from '../../core/components/card/card';
import { CDatePicker } from '../../core/components/date-picker/date-picker';
import { CFormSkeleton } from '../../core/components/form-skeleton/form-skeleton';
import { CInput } from '../../core/components/input/input';
import { CSelect, ISelectOption } from '../../core/components/select/select';
import { CTextarea } from '../../core/components/textarea/textarea';
import { FFieldError } from '../../core/erros/error-message-resolver';
import { VErrorMessages } from '../../core/erros/error-messages';
import { IHasUnsavedChanges } from '../../core/guards/unsaved-changes-guard';
import { IAppError } from '../../core/interfaces/common/app-error';
import { IEvent } from '../../core/interfaces/event/event';
import { IVenueSummary } from '../../core/interfaces/venue/venue-summary';
import {
  FAddTouched,
  FClearFieldError,
  FVisibleFieldErrors,
} from '../../core/schemas/zod-validation';
import { CEventFacade } from '../../core/services/event-facade';
import { FGetFileProblem, VUploadFileField } from '../../core/services/upload-facade';
import { CVenueFacade } from '../../core/services/venue-facade';
import { CFlyerPicker } from '../../features/event-form/components/flyer-picker/flyer-picker';
import { CListingPreview } from '../../features/event-form/components/listing-preview/listing-preview';
import {
  FEmptyEventDraft,
  FEventDraftFrom,
  FFromLocalInput,
  FToEventRequest,
  FValidateEventDraft,
  IEventDraft,
  TEventDraftField,
  TEventFormErrors,
  VEventCategories,
  VEventDraftFields,
} from '../../features/event-form/models/event-draft';
import { VEventStatusDisplay } from '../../features/my-events/models/event-status-display';
import { CConfirmDialog } from '../../shared/components/confirm-dialog/confirm-dialog';
import { CEventSteps } from '../../shared/components/event-steps/event-steps';

const VEventsPath = '/organizer/events';
/** Enough for the venue picker; the API caps a page at 100. */
const VVenuePageSize = 100;

/**
 * Creates an event as a draft (`/organizer/events/new`) or edits one (`/organizer/events/:id/edit`).
 * The flyer is uploaded when the form is saved. A draft goes on to its tickets once saved, and can be deleted;
 * a published event goes back to its page. A cancelled event opens read only.
 * Leaving with unsaved changes asks first (`FUnsavedChangesGuard` and the browser's beforeunload).
 */
@Component({
  selector: 'app-event-form',
  imports: [
    CBackLink,
    CButton,
    CCard,
    CConfirmDialog,
    CDatePicker,
    CFormSkeleton,
    CEventSteps,
    CFlyerPicker,
    CInput,
    CListingPreview,
    CSelect,
    CTextarea,
  ],
  templateUrl: './event-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:beforeunload)': 'MWarnBeforeUnload($event)' },
})
export class CEventForm implements IHasUnsavedChanges {
  private readonly VEventFacade = inject(CEventFacade);
  private readonly VVenueFacade = inject(CVenueFacade);
  private readonly VRouter = inject(Router);
  private readonly VDestroyRef = inject(DestroyRef);

  protected readonly VCategories = VEventCategories;
  protected readonly VEventId = inject(ActivatedRoute).snapshot.paramMap.get('id');

  protected readonly VDraft = signal<IEventDraft>(FEmptyEventDraft());
  private readonly VTouched = signal<ReadonlySet<TEventDraftField>>(new Set());
  private readonly VSubmitted = signal(false);
  private readonly VValidationTick = signal(0);
  private readonly VServerErrors = signal<TEventFormErrors>({});
  protected readonly VFormError = signal('');
  protected readonly VEvent = signal<IEvent | null>(null);
  protected readonly VLoading = signal(this.VEventId !== null);
  protected readonly VLoadError = signal('');
  protected readonly VSubmitting = signal(false);
  protected readonly VFlyerFile = signal<File | null>(null);
  protected readonly VFlyerError = signal('');
  private readonly VFlyerObjectUrl = signal<string | null>(null);
  /** The draft as it was loaded (or empty, for a new event), to tell whether anything changed. */
  private readonly VInitialDraft = signal<IEventDraft>(FEmptyEventDraft());
  private readonly VSaved = signal(false);
  protected readonly VAskDelete = signal(false);
  protected readonly VDeleting = signal(false);
  protected readonly VDeleteError = signal('');

  private readonly VClientErrors = computed(() => {
    this.VValidationTick();
    return FValidateEventDraft(this.VDraft());
  });
  protected readonly VErrors = computed(() =>
    FVisibleFieldErrors(
      this.VClientErrors(),
      this.VServerErrors(),
      this.VTouched(),
      this.VSubmitted(),
    ),
  );

  protected readonly VVenues = rxResource({
    stream: () => this.VVenueFacade.MList({ pageSize: VVenuePageSize }),
  });
  protected readonly VVenueOptions = computed<ISelectOption[]>(() => {
    const VOptions = FVenueOptions(this.VVenues.value()?.items ?? []);
    const VCurrent = this.VEvent()?.venue;
    if (VCurrent && !VOptions.some((VOption) => VOption.value === VCurrent.id)) {
      VOptions.unshift({ value: VCurrent.id, label: `${VCurrent.name} · ${VCurrent.city}` });
    }
    return [{ value: '', label: 'Choose a venue' }, ...VOptions];
  });

  protected readonly VReadOnly = computed(() => this.VEvent()?.status === 'cancelled');
  protected readonly VTitle = computed(() => {
    if (!this.VEventId) return 'New Event';
    return this.VReadOnly() ? (this.VEvent()?.name ?? 'Event') : 'Edit Event';
  });
  /** Only drafts are still being set up: a published or cancelled event has its own page instead. */
  protected readonly VShowSteps = computed(
    () => !this.VLoadError() && (!this.VEventId || this.VEvent()?.status === 'draft'),
  );
  /** New events, drafts, and events that didn't load (their way back is My Events). */
  protected readonly VIsDraft = computed(() => (this.VEvent()?.status ?? 'draft') === 'draft');
  protected readonly VBackPath = computed(() =>
    this.VIsDraft() ? VEventsPath : `${VEventsPath}/${this.VEventId}`,
  );
  protected readonly VBackLabel = computed(() =>
    this.VIsDraft() ? 'Back to My Events' : 'Back to the Event',
  );
  protected readonly VSubmitLabel = computed(() => {
    if (!this.VEventId) return 'Save Draft';
    return this.VIsDraft() ? 'Save & Continue' : 'Save Changes';
  });
  protected readonly VStatus = computed(
    () => VEventStatusDisplay[this.VEvent()?.status ?? 'draft'],
  );
  protected readonly VFlyerPreview = computed(
    () => this.VFlyerObjectUrl() ?? this.VEvent()?.flyerUrl ?? null,
  );
  protected readonly VPreviewStartsAt = computed(() => {
    const VStartsAt = this.VDraft().startsAt;
    return VStartsAt && !Number.isNaN(new Date(VStartsAt).getTime())
      ? FFromLocalInput(VStartsAt)
      : null;
  });
  protected readonly VPreviewVenue = computed(() => {
    const VId = this.VDraft().venueId;
    return VId ? (this.VVenueOptions().find((VOption) => VOption.value === VId)?.label ?? '') : '';
  });

  constructor() {
    if (this.VEventId) {
      this.MLoad(this.VEventId);
    }
    this.VDestroyRef.onDestroy(() => this.MRevokeFlyerUrl());
  }

  MSet(VField: TEventDraftField, VValue: string): void {
    const VNextDraft = { ...this.VDraft(), [VField]: VValue };
    this.VDraft.set(VNextDraft);
    this.VServerErrors.update((VErrors) =>
      VField === 'startsAt'
        ? FClearFieldError(VErrors, 'startsAt', 'endsAt')
        : FClearFieldError(VErrors, VField),
    );
    if (this.VFormError()) {
      this.VFormError.set('');
    }
    if (
      (VField === 'endsAt' && VValue.length > 0) ||
      (VField === 'startsAt' && VNextDraft.endsAt.length > 0)
    ) {
      this.VTouched.update((VTouched) => FAddTouched(VTouched, 'endsAt'));
    }
  }

  MBlur(VField: TEventDraftField): void {
    this.VTouched.update((VTouched) => FAddTouched(VTouched, VField));
  }

  MPickFlyer(VFile: File): void {
    const VProblem = FGetFileProblem(VFile);
    this.VFlyerError.set(VProblem ?? '');
    if (VProblem) {
      return;
    }
    this.MRevokeFlyerUrl();
    this.VFlyerFile.set(VFile);
    this.VFlyerObjectUrl.set(URL.createObjectURL(VFile));
  }

  MSubmit(VEvent: Event): void {
    VEvent.preventDefault();
    if (this.VSubmitting() || this.VReadOnly()) {
      return;
    }

    this.VSubmitted.set(true);
    this.VValidationTick.update((VTick) => VTick + 1);
    this.VFormError.set('');
    if (Object.keys(this.VClientErrors()).length > 0 || this.VFlyerError()) {
      return;
    }

    const VRequest = FToEventRequest(this.VDraft(), this.VEvent()?.flyerKey ?? null);
    const VFlyer = this.VFlyerFile();
    const VSave = this.VEventId
      ? this.VEventFacade.MUpdate(this.VEventId, VRequest, VFlyer)
      : this.VEventFacade.MCreate(VRequest, VFlyer);

    this.VServerErrors.set({});
    this.VSubmitting.set(true);
    VSave.pipe(takeUntilDestroyed(this.VDestroyRef)).subscribe({
      next: (VSavedEvent) => {
        this.VSaved.set(true);
        // A draft goes on to its tickets; a published event goes back to its page.
        const VNext =
          VSavedEvent.status === 'draft'
            ? `${VEventsPath}/${VSavedEvent.id}/tickets`
            : `${VEventsPath}/${VSavedEvent.id}`;
        void this.VRouter.navigateByUrl(VNext);
      },
      error: (VError: IAppError) => {
        this.VSubmitting.set(false);
        this.MShowError(VError);
      },
    });
  }

  MCancel(): void {
    void this.VRouter.navigateByUrl(this.VBackPath());
  }

  MAskDelete(): void {
    this.VDeleteError.set('');
    this.VAskDelete.set(true);
  }

  MCloseDelete(): void {
    this.VAskDelete.set(false);
  }

  MConfirmDelete(): void {
    if (!this.VEventId || this.VDeleting()) {
      return;
    }
    this.VDeleting.set(true);
    this.VDeleteError.set('');
    this.VEventFacade.MDelete(this.VEventId)
      .pipe(takeUntilDestroyed(this.VDestroyRef))
      .subscribe({
        next: () => {
          this.VSaved.set(true);
          this.VAskDelete.set(false);
          void this.VRouter.navigateByUrl(VEventsPath);
        },
        error: (VError: IAppError) => {
          this.VDeleting.set(false);
          this.VDeleteError.set(VError.message);
        },
      });
  }

  MHasUnsavedChanges(): boolean {
    if (this.VSaved() || this.VReadOnly()) {
      return false;
    }
    return (
      this.VFlyerFile() !== null ||
      JSON.stringify(this.VDraft()) !== JSON.stringify(this.VInitialDraft())
    );
  }

  MWarnBeforeUnload(VEvent: BeforeUnloadEvent): void {
    if (this.MHasUnsavedChanges()) {
      VEvent.preventDefault();
    }
  }

  private MLoad(VId: string): void {
    this.VEventFacade.MGet(VId)
      .pipe(takeUntilDestroyed(this.VDestroyRef))
      .subscribe({
        next: (VEvent) => {
          this.VEvent.set(VEvent);
          this.VDraft.set(FEventDraftFrom(VEvent));
          this.VInitialDraft.set(FEventDraftFrom(VEvent));
          this.VTouched.set(new Set());
          this.VSubmitted.set(false);
          this.VServerErrors.set({});
          this.VLoading.set(false);
        },
        error: (VError: IAppError) => {
          // A malformed id gets a 404 with no body, so the status says more than the generic message.
          this.VLoadError.set(
            VError.status === 404 ? VErrorMessages.EventNotFound : VError.message,
          );
          this.VLoading.set(false);
        },
      });
  }

  private MShowError(VError: IAppError): void {
    if (VError.code !== 'InvalidParameters' || !VError.errors) {
      this.VFormError.set(VError.message);
      return;
    }
    const VFlyerError = FFieldError(VError, VUploadFileField) || FFieldError(VError, 'flyerKey');
    const VErrors = Object.fromEntries(
      VEventDraftFields.map((VField) => [VField, FFieldError(VError, VField)]).filter(
        ([, VMessage]) => VMessage,
      ),
    ) as TEventFormErrors;
    this.VServerErrors.set(VErrors);
    this.VFlyerError.set(VFlyerError);
    if (Object.keys(VErrors).length === 0 && !VFlyerError) {
      this.VFormError.set(VError.message);
    }
  }

  private MRevokeFlyerUrl(): void {
    const VUrl = this.VFlyerObjectUrl();
    if (VUrl) {
      URL.revokeObjectURL(VUrl);
    }
  }
}

/** One option per venue, `Name · City`. Venues sharing a name and city also show the address, to tell them apart. */
function FVenueOptions(VVenues: IVenueSummary[]): ISelectOption[] {
  const FLabel = (VVenue: IVenueSummary) => `${VVenue.name} · ${VVenue.city}`;
  const VCounts = new Map<string, number>();
  for (const VVenue of VVenues) {
    VCounts.set(FLabel(VVenue), (VCounts.get(FLabel(VVenue)) ?? 0) + 1);
  }
  return VVenues.map((VVenue) => ({
    value: VVenue.id,
    label:
      (VCounts.get(FLabel(VVenue)) ?? 0) > 1
        ? `${FLabel(VVenue)} · ${VVenue.address}`
        : FLabel(VVenue),
  }));
}
