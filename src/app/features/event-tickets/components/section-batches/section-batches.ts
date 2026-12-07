import { CurrencyPipe, DecimalPipe } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
  untracked,
} from '@angular/core';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';
import { CBadge } from '../../../../core/components/badge/badge';
import { CButton } from '../../../../core/components/button/button';
import { CCard } from '../../../../core/components/card/card';
import { CInput } from '../../../../core/components/input/input';
import { ISectionTickets } from '../../../../core/interfaces/ticket/section-tickets';
import { ITicketBatchRequest } from '../../../../core/interfaces/ticket/ticket-batch-request';
import { FAddTouched, FVisibleFieldErrors } from '../../../../core/schemas/zod-validation';
import {
  FEmptyBatchDraft,
  FPlacesLeft,
  FToBatchRequest,
  FValidateBatchDraft,
  IBatchDraft,
  TBatchDraftField,
} from '../../models/batch-draft';

/**
 * One section of the event on the tickets step: its batches and, while the event can still get tickets, the form of
 * its next batch. The form starts over when this section gets tickets, and keeps what was typed when another one does.
 */
@Component({
  selector: 'app-section-batches',
  imports: [CBadge, CButton, CCard, CInput, CurrencyPipe, DecimalPipe, HlmSkeleton],
  templateUrl: './section-batches.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CSectionBatches {
  readonly VSection = input.required<ISectionTickets>({ alias: 'section' });
  /** Rows of a seated section with seats still without tickets; `null` while they load. */
  readonly VFreeRows = input<string[] | null>(null, { alias: 'freeRows' });
  /** Whether buyers can already get tickets. Before that, the first batch is only the one that will open first. */
  readonly VPublished = input(false, { alias: 'published', transform: booleanAttribute });
  readonly VReadOnly = input(false, { alias: 'readOnly', transform: booleanAttribute });
  readonly VAdding = input(false, { alias: 'adding', transform: booleanAttribute });
  /** Why the last add failed. Empty means no error. */
  readonly VError = input('', { alias: 'error' });
  readonly VAdd = output<ITicketBatchRequest>({ alias: 'add' });

  /** Changes only when this section got tickets or other free rows, not every time the page reloads. */
  private readonly VFormKey = computed(() =>
    JSON.stringify([this.VSection().sectionId, this.VSection().ticketCount, this.VFreeRows()]),
  );
  protected readonly VDraft = linkedSignal<string, IBatchDraft>({
    source: this.VFormKey,
    // Untracked: the rows arrive as a new array on every reload, and only the key says they changed.
    computation: () => FEmptyBatchDraft(untracked(this.VFreeRows) ?? []),
  });
  private readonly VTouched = linkedSignal<string, ReadonlySet<TBatchDraftField>>({
    source: this.VFormKey,
    computation: () => new Set(),
  });
  private readonly VSubmitted = linkedSignal<string, boolean>({
    source: this.VFormKey,
    computation: () => false,
  });

  private readonly VClientErrors = computed(() =>
    FValidateBatchDraft(this.VDraft(), this.VSection(), this.VFreeRows() ?? []),
  );
  protected readonly VErrors = computed(() =>
    FVisibleFieldErrors(this.VClientErrors(), {}, this.VTouched(), this.VSubmitted()),
  );
  protected readonly VIsSeated = computed(() => this.VSection().type === 'seated');
  protected readonly VPlacesLeft = computed(() => FPlacesLeft(this.VSection()));
  protected readonly VIdPrefix = computed(() => `batch-${this.VSection().sectionId}`);

  MSetPrice(VValue: string): void {
    this.VDraft.update((VDraft) => ({ ...VDraft, price: VValue }));
  }

  MSetQuantity(VValue: string): void {
    this.VDraft.update((VDraft) => ({ ...VDraft, quantity: VValue }));
  }

  MBlur(VField: TBatchDraftField): void {
    this.VTouched.update((VTouched) => FAddTouched(VTouched, VField));
  }

  MToggleRow(VRow: string): void {
    this.VDraft.update((VDraft) => ({
      ...VDraft,
      rows: VDraft.rows.includes(VRow)
        ? VDraft.rows.filter((VChosen) => VChosen !== VRow)
        : [...VDraft.rows, VRow],
    }));
    this.VTouched.update((VTouched) => FAddTouched(VTouched, 'rows'));
  }

  MSetAllRows(VAll: boolean): void {
    this.VDraft.update((VDraft) => ({
      ...VDraft,
      rows: VAll ? [...(this.VFreeRows() ?? [])] : [],
    }));
    this.VTouched.update((VTouched) => FAddTouched(VTouched, 'rows'));
  }

  MSubmit(VEvent: Event): void {
    VEvent.preventDefault();
    if (this.VAdding() || this.VReadOnly()) {
      return;
    }
    this.VSubmitted.set(true);
    if (Object.keys(this.VClientErrors()).length > 0) {
      return;
    }
    this.VAdd.emit(FToBatchRequest(this.VDraft(), this.VSection(), this.VFreeRows() ?? []));
  }
}
