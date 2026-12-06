import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CCard } from '../../../../core/components/card/card';
import { FSectionCapacity, ISectionDraft } from '../../models/venue-draft';

interface ISummaryLine {
  key: number;
  label: string;
  capacity: number;
}

/** Places per section and the venue's total, as the form stands. The actions are projected below. */
@Component({
  selector: 'app-venue-summary',
  imports: [CCard, DecimalPipe],
  templateUrl: './venue-summary.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CVenueSummary {
  readonly VSections = input.required<ISectionDraft[]>({ alias: 'sections' });

  protected readonly VLines = computed<ISummaryLine[]>(() =>
    this.VSections().map((VSection) => ({
      key: VSection.key,
      label: `${VSection.name.trim() || 'Untitled'} · ${FSectionKind(VSection)}`,
      capacity: FSectionCapacity(VSection),
    })),
  );
  protected readonly VTotal = computed(() =>
    this.VLines().reduce((VTotal, VLine) => VTotal + VLine.capacity, 0),
  );
}

function FSectionKind(VSection: ISectionDraft): string {
  if (VSection.type === 'general_admission') {
    return 'general admission';
  }
  return VSection.rows.length === 1 ? '1 row' : `${VSection.rows.length} rows`;
}
