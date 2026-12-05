import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CButton } from '../../core/components/button/button';
import { CCard } from '../../core/components/card/card';
import { CInput } from '../../core/components/input/input';
import { FFieldError } from '../../core/erros/error-message-resolver';
import { IAppError } from '../../core/interfaces/common/app-error';
import { IVenue } from '../../core/interfaces/venue/venue';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CVenueFacade } from '../../core/services/venue-facade';
import { CSectionEditor } from '../../features/venue-form/components/section-editor/section-editor';
import { CVenueSummary } from '../../features/venue-form/components/venue-summary/venue-summary';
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
 */
@Component({
  selector: 'app-venue-form',
  imports: [CButton, CCard, CInput, CSectionEditor, CVenueSummary, RouterLink],
  templateUrl: './venue-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CVenueForm {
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
      next: () => void this.VRouter.navigateByUrl(VVenuesPath),
      error: (VError: IAppError) => {
        this.VSubmitting.set(false);
        this.MShowError(VError);
      },
    });
  }

  MCancel(): void {
    void this.VRouter.navigateByUrl(VVenuesPath);
  }

  private MLoad(VId: string): void {
    this.VVenueFacade.MGet(VId)
      .pipe(takeUntilDestroyed(this.VDestroyRef))
      .subscribe({
        next: (VVenue) => {
          this.VVenue.set(VVenue);
          this.VDetails.set(FVenueDetailsFrom(VVenue));
          this.VSections.set(VVenue.sections.map(FSectionDraftFrom));
          this.VLoading.set(false);
        },
        error: (VError: IAppError) => {
          this.VLoadError.set(VError.message);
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
