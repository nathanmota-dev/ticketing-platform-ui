import { TestBed } from '@angular/core/testing';
import { FNewRowDraft, FNewSectionDraft, ISectionDraft } from '../../models/venue-draft';
import { CSectionEditor } from './section-editor';

describe('CSectionEditor', () => {
  async function FSetup(VSection: ISectionDraft) {
    const VFixture = TestBed.createComponent(CSectionEditor);
    VFixture.componentRef.setInput('section', VSection);
    await VFixture.whenStable();
    const VChanges: ISectionDraft[] = [];
    VFixture.componentInstance.VChange.subscribe((VSection) => VChanges.push(VSection));
    const VElement = VFixture.nativeElement as HTMLElement;
    const FButton = (VText: string) =>
      Array.from(VElement.querySelectorAll('button')).find(
        (VButton) => VButton.textContent?.trim() === VText,
      ) as HTMLButtonElement;
    return { VFixture, VElement, VChanges, FButton };
  }

  it('shows the capacity of a general admission section and emits typed changes', async () => {
    const VSection = { ...FNewSectionDraft('general_admission'), name: 'Floor', capacity: '800' };
    const { VElement, VChanges } = await FSetup(VSection);
    const VCapacity = VElement.querySelector(
      `#section-${VSection.key}-capacity`,
    ) as HTMLInputElement;
    expect(VCapacity.value).toBe('800');

    VCapacity.value = '900';
    VCapacity.dispatchEvent(new Event('input'));
    expect(VChanges.at(-1)).toEqual({ ...VSection, capacity: '900' });
  });

  it('starts a seated section with row A without submitting the parent form', async () => {
    const VSection = FNewSectionDraft('general_admission');
    const { VChanges, FButton } = await FSetup(VSection);
    const VSeatedButton = FButton('Seated');
    expect(VSeatedButton.getAttribute('type')).toBe('button');
    VSeatedButton.click();
    expect(VChanges.at(-1)?.type).toBe('seated');
    expect(VChanges.at(-1)?.rows.map((VRow) => VRow.label)).toEqual(['A']);
  });

  it('shows per-row errors and emits fieldBlur for row inputs', async () => {
    const VRow = FNewRowDraft('A', '0');
    const VSection = { ...FNewSectionDraft('seated'), rows: [VRow] };
    const { VFixture, VElement } = await FSetup(VSection);
    const VBlurred: string[] = [];
    VFixture.componentInstance.VFieldBlur.subscribe((VField) => VBlurred.push(VField));

    VFixture.componentRef.setInput('errors', {
      rows: 'Each row needs between 1 and 1,000 seats.',
      rowErrors: { [VRow.key]: { seatCount: '1–1,000 seats.' } },
    });
    await VFixture.whenStable();

    const VSeatsInput = VElement.querySelector(
      `#section-${VSection.key}-row-${VRow.key}-seats`,
    ) as HTMLInputElement;
    expect(
      VElement.querySelector(`#section-${VSection.key}-row-${VRow.key}-seats-error`)?.textContent?.trim(),
    ).toBe('1–1,000 seats.');

    VSeatsInput.dispatchEvent(new Event('blur'));
    expect(VBlurred).toEqual([`row:${VRow.key}:seatCount`]);
  });

  it('adds the next row with the same seats and removes rows', async () => {
    const VSection = { ...FNewSectionDraft('seated'), rows: [FNewRowDraft('A', '20')] };
    const { VFixture, VElement, VChanges, FButton } = await FSetup(VSection);
    FButton('Add row').click();
    const VAdded = VChanges.at(-1)!;
    expect(VAdded.rows.map((VRow) => [VRow.label, VRow.seatCount])).toEqual([
      ['A', '20'],
      ['B', '20'],
    ]);

    VFixture.componentRef.setInput('section', VAdded);
    await VFixture.whenStable();
    (VElement.querySelector('button[aria-label="Remove row B"]') as HTMLButtonElement).click();
    expect(VChanges.at(-1)?.rows.map((VRow) => VRow.label)).toEqual(['A']);
  });

  it('shows its errors and keeps the only section from being removed', async () => {
    const VSection = FNewSectionDraft('general_admission');
    const { VFixture, VElement } = await FSetup(VSection);
    VFixture.componentRef.setInput('errors', { name: 'Enter the section name.' });
    VFixture.componentRef.setInput('removable', false);
    await VFixture.whenStable();

    expect(VElement.querySelector(`#section-${VSection.key}-name-error`)?.textContent?.trim()).toBe(
      'Enter the section name.',
    );
    expect(
      (VElement.querySelector('button[aria-label="Remove section"]') as HTMLButtonElement).disabled,
    ).toBe(true);
  });
});
