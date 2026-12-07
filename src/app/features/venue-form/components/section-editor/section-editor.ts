import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CButton } from '../../../../core/components/button/button';
import { CInput } from '../../../../core/components/input/input';
import { TVenueSectionType } from '../../../../core/interfaces/venue/venue-section-type';
import {
  FNewRowDraft,
  FNextRowLabel,
  IRowDraft,
  ISectionDraft,
  ISectionErrors,
  VSectionTypes,
} from '../../models/venue-draft';

/** Edits one section: its name and type, then a capacity (general admission) or rows of seats (seated). */
@Component({
  selector: 'app-section-editor',
  imports: [CButton, CInput],
  templateUrl: './section-editor.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CSectionEditor {
  readonly VSection = input.required<ISectionDraft>({ alias: 'section' });
  readonly VErrors = input<ISectionErrors>({}, { alias: 'errors' });
  readonly VRemovable = input(true, { alias: 'removable' });
  readonly VChange = output<ISectionDraft>({ alias: 'change' });
  readonly VFieldBlur = output<string>({ alias: 'fieldBlur' });
  readonly VRemove = output<void>({ alias: 'remove' });

  protected readonly VTypes = VSectionTypes;

  MPatch(VPatch: Partial<ISectionDraft>): void {
    this.VChange.emit({ ...this.VSection(), ...VPatch });
  }

  MSetType(VType: TVenueSectionType): void {
    const VRows = this.VSection().rows;
    this.MPatch({
      type: VType,
      rows: VType === 'seated' && VRows.length === 0 ? [FNewRowDraft('A')] : VRows,
    });
  }

  MAddRow(): void {
    const VRows = this.VSection().rows;
    this.MPatch({
      rows: [...VRows, FNewRowDraft(FNextRowLabel(VRows), VRows.at(-1)?.seatCount ?? '')],
    });
  }

  MPatchRow(VKey: number, VPatch: Partial<IRowDraft>): void {
    this.MPatch({
      rows: this.VSection().rows.map((VRow) => (VRow.key === VKey ? { ...VRow, ...VPatch } : VRow)),
    });
  }

  MRemoveRow(VKey: number): void {
    this.MPatch({ rows: this.VSection().rows.filter((VRow) => VRow.key !== VKey) });
  }
}
