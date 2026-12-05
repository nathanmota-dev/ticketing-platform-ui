import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';

export type TPaginationItem =
  { kind: 'page'; page: number; active: boolean } | { kind: 'gap'; key: string };

const VMaxVisiblePages = 7;

@Component({
  selector: 'app-pagination',
  templateUrl: './pagination.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CPagination {
  readonly VPage = model(1, { alias: 'page' });
  readonly VPageSize = input.required<number>({ alias: 'pageSize' });
  readonly VTotal = input.required<number>({ alias: 'total' });

  protected readonly VTotalPages = computed(() =>
    Math.max(1, Math.ceil(this.VTotal() / this.VPageSize())),
  );
  protected readonly VItems = computed(() => FGetPaginationItems(this.VPage(), this.VTotalPages()));
  protected readonly VIsFirst = computed(() => this.VPage() <= 1);
  protected readonly VIsLast = computed(() => this.VPage() >= this.VTotalPages());
  protected readonly VRangeStart = computed(() =>
    this.VTotal() === 0 ? 0 : (this.VPage() - 1) * this.VPageSize() + 1,
  );
  protected readonly VRangeEnd = computed(() =>
    Math.min(this.VPage() * this.VPageSize(), this.VTotal()),
  );

  MGoTo(VTarget: number): void {
    const VClamped = Math.min(Math.max(VTarget, 1), this.VTotalPages());
    if (VClamped !== this.VPage()) this.VPage.set(VClamped);
  }
}

export function FGetPaginationItems(VPage: number, VTotalPages: number): TPaginationItem[] {
  const FPageItem = (VNumber: number): TPaginationItem => ({
    kind: 'page',
    page: VNumber,
    active: VNumber === VPage,
  });

  if (VTotalPages <= VMaxVisiblePages) {
    return Array.from({ length: VTotalPages }, (_, VIndex) => FPageItem(VIndex + 1));
  }

  const VStart = Math.max(2, Math.min(VPage - 1, VTotalPages - 4));
  const VEnd = Math.min(VTotalPages - 1, Math.max(VPage + 1, 5));
  const VItems: TPaginationItem[] = [FPageItem(1)];

  if (VStart > 2) VItems.push({ kind: 'gap', key: 'start' });
  for (let VNumber = VStart; VNumber <= VEnd; VNumber++) VItems.push(FPageItem(VNumber));
  if (VEnd < VTotalPages - 1) VItems.push({ kind: 'gap', key: 'end' });
  VItems.push(FPageItem(VTotalPages));

  return VItems;
}
