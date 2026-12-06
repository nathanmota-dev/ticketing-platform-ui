import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { CBackLink } from '../../core/components/back-link/back-link';
import { CButton } from '../../core/components/button/button';
import { CCard } from '../../core/components/card/card';
import { CInput } from '../../core/components/input/input';
import { FFieldError } from '../../core/erros/error-message-resolver';
import { VErrorMessages } from '../../core/erros/error-messages';
import { IHasUnsavedChanges } from '../../core/guards/unsaved-changes-guard';
import { IAppError } from '../../core/interfaces/common/app-error';
import { IVenue } from '../../core/interfaces/venue/venue';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CVenueFacade } from '../../core/services/venue-facade';
import { CSectionEditor } from '../../features/venue-form/components/section-editor/section-editor';
import { CVenueSummary } from '../../features/venue-form/components/venue-summary/venue-summary';
import { CConfirmDialog } from '../../shared/components/confirm-dialog/confirm-dialog';
import {
  FEmptyVenueDetails,
  FHasErrors,
  FNewSectionDraft,
  FSectionDraftFrom,
  FSectionsChange,
  FToSectionRequest,
  FTrimDetails,
  FValidateVenue,
  FVenueDetailsFrom,
  ISectionDraft,
  IVenueFormErrors,
  TVenueDetailsDraft,
  TVenueDetailsField,
  VVenueDetailsFields,
} from '../../features/venue-form/models/venue-draft';

const VVenuesPath = '/organizer/venues';

/**
 * Creates a venue with its sections (`/organizer/venues/new`) or edits one (`/organizer/venues/:id/edit`).
 * A venue someone else created opens read only for an organizer.
 * Leaving with unsaved changes asks first (`FUnsavedChangesGuard` and the browser's beforeunload).
 */ @Component({
  selector: 'app-venue-form',
  imports: [CBackLink, CButton, CCard, CConfirmDialog, CInput, CSectionEditor, CVenueSummary],
  templateUrl: './venue-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:beforeunload)': 'MWarnBeforeUnload($event)' },
})
export class CVenueForm implements IHasUnsavedChanges {
  private readonly VVenueFacade = inject(CVenueFacade);
  private readonly VAuth = inject(CAuthFacade);
  private readonly VRouter = inject(Router);
  private readonly VDestroyRef = inject(DestroyRef);

  protected readonly VVenuesPath = VVenuesPath;
  protected readonly VDetailsFields = VVenueDetailsFields;
  protected readonly VVenueId = inject(ActivatedRoute).snapshot.paramMap.get('id');

  protected readonly VDetails = signal<TVenueDetailsDraft>(FEmptyVenueDetails());
  protected readonly VSections = signal<ISectionDraft[]>(this.VVenueId ? [] : [FNewSectionDraft()]);
  protected readonly VErrors = signal<IVenueFormErrors>({
    details: {},
    sections: {},
    sectionList: '',
  });
  protected readonly VFormError = signal('');
  protected readonly VVenue = signal<IVenue | null>(null);
  protected readonly VLoading = signal(this.VVenueId !== null);
  protected readonly VLoadError = signal('');
  protected readonly VSubmitting = signal(false);
  /** The form as it was loaded (or empty, for a new venue), to tell whether anything changed. */
  private readonly VInitialState = signal(FFormState(this.VDetails(), this.VSections()));
  private readonly VSaved = signal(false);
  protected readonly VAskDelete = signal(false);
  protected readonly VDeleting = signal(false);
  protected readonly VDeleteError = signal('');

  protected readonly VReadOnly = computed(() => {
    const VVenue = this.VVenue();
    return (
      VVenue !== null &&
      !this.VAuth.MHasRole('admin') &&
      VVenue.createdById !== this.VAuth.VCurrentUser()?.id
    );
  });
  protected readonly VTitle = computed(() =>
    !this.VVenueId
      ? 'New Venue'
      : this.VReadOnly()
        ? (this.VVenue()?.name ?? 'Venue')
        : 'Edit Venue',
  );

  constructor() {
    if (this.VVenueId) {
      this.MLoad(this.VVenueId);
    }
  }

  MSetDetail(VField: TVenueDetailsField, VValue: string): void {
    this.VDetails.update((VDetails) => ({ ...VDetails, [VField]: VValue }));
  }

  MAddSection(): void {
    this.VSections.update((VSections) => [...VSections, FNewSectionDraft()]);
  }

  MChangeSection(VSection: ISectionDraft): void {
    this.VSections.update((VSections) =>
      VSections.map((VCurrent) => (VCurrent.key === VSection.key ? VSection : VCurrent)),
    );
  }

  MRemoveSection(VKey: number): void {
    this.VSections.update((VSections) => VSections.filter((VSection) => VSection.key !== VKey));
  }

  MSubmit(VEvent: Event): void {
    VEvent.preventDefault();
    if (this.VSubmitting() || this.VReadOnly()) {
      return;
    }

    const VErrors = FValidateVenue(this.VDetails(), this.VSections());
    this.VErrors.set(VErrors);
    this.VFormError.set('');
    if (FHasErrors(VErrors)) {
      return;
    }

    const VDetails = FTrimDetails(this.VDetails());
    const VVenue = this.VVenue();
    const VSave =
      this.VVenueId && VVenue
        ? this.VVenueFacade.MUpdateWithSections(
            this.VVenueId,
            VDetails,
            FSectionsChange(VVenue.sections, this.VSections()),
          )
        : this.VVenueFacade.MCreate({
            ...VDetails,
            sections: this.VSections().map(FToSectionRequest),
          });

    this.VSubmitting.set(true);
    VSave.pipe(takeUntilDestroyed(this.VDestroyRef)).subscribe({
      next: () => {
        this.VSaved.set(true);
        void this.VRouter.navigateByUrl(VVenuesPath);
      },
      error: (VError: IAppError) => {
        this.VSubmitting.set(false);
        this.MShowError(VError);
      },
    });
  }

  MCancel(): void {
    void this.VRouter.navigateByUrl(VVenuesPath);
  }

  MAskDelete(): void {
    this.VDeleteError.set('');
    this.VAskDelete.set(true);
  }

  MCloseDelete(): void {
    this.VAskDelete.set(false);
  }

  MConfirmDelete(): void {
    if (!this.VVenueId || this.VDeleting()) {
      return;
    }
    this.VDeleting.set(true);
    this.VDeleteError.set('');
    this.VVenueFacade.MDelete(this.VVenueId)
      .pipe(takeUntilDestroyed(this.VDestroyRef))
      .subscribe({
        next: () => {
          this.VSaved.set(true);
          this.VAskDelete.set(false);
          void this.VRouter.navigateByUrl(VVenuesPath);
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
    return FFormState(this.VDetails(), this.VSections()) !== this.VInitialState();
  }

  MWarnBeforeUnload(VEvent: BeforeUnloadEvent): void {
    if (this.MHasUnsavedChanges()) {
      VEvent.preventDefault();
    }
  }

  private MLoad(VId: string): void {
    this.VVenueFacade.MGet(VId)
      .pipe(takeUntilDestroyed(this.VDestroyRef))
      .subscribe({
        next: (VVenue) => {
          this.VVenue.set(VVenue);
          this.VDetails.set(FVenueDetailsFrom(VVenue));
          this.VSections.set(VVenue.sections.map(FSectionDraftFrom));
          this.VInitialState.set(FFormState(this.VDetails(), this.VSections()));
          this.VLoading.set(false);
        },
        error: (VError: IAppError) => {
          // A malformed id gets a 404 with no body, so the status says more than the generic message.
          this.VLoadError.set(
            VError.status === 404 ? VErrorMessages.VenueNotFound : VError.message,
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
    const VDetails = Object.fromEntries(
      VVenueDetailsFields.map(({ field }) => [field, FFieldError(VError, field)]).filter(
        ([, VMessage]) => VMessage,
      ),
    );
    this.VErrors.set({
      details: VDetails,
      sections: {},
      sectionList: FFieldError(VError, 'sections'),
    });
    if (Object.keys(VDetails).length === 0) {
      this.VFormError.set(Object.values(VError.errors)[0]?.[0] ?? VError.message);
    }
  }
}

/** The editable part of the form, as a string that is equal for equal forms. */
function FFormState(VDetails: TVenueDetailsDraft, VSections: ISectionDraft[]): string {
  return JSON.stringify({ VDetails, VSections });
}
