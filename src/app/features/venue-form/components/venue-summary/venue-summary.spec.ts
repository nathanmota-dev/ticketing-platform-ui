import { TestBed } from '@angular/core/testing';
import { FNewRowDraft, FNewSectionDraft } from '../../models/venue-draft';
import { CVenueSummary } from './venue-summary';

describe('CVenueSummary', () => {
  it('lists the places of each section and the total', async () => {
    const VFixture = TestBed.createComponent(CVenueSummary);
    VFixture.componentRef.setInput('sections', [
      { ...FNewSectionDraft('general_admission'), name: 'Floor', capacity: '800' },
      {
        ...FNewSectionDraft('seated'),
        name: 'Lower Seats',
        rows: [FNewRowDraft('A', '600'), FNewRowDraft('B', '600')],
      },
    ]);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    const VLines = Array.from(VElement.querySelectorAll('dt')).map((VTerm) =>
      VTerm.textContent?.trim(),
    );
    expect(VLines).toEqual(['Floor · general admission', 'Lower Seats · 2 rows', 'Total capacity']);
    expect(VElement.querySelector('[data-testid="venue-total"]')?.textContent?.trim()).toBe(
      '2,000',
    );
  });
});
