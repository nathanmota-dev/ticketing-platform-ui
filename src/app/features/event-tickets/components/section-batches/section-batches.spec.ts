import { TestBed } from '@angular/core/testing';
import { ISectionTickets } from '../../../../core/interfaces/ticket/section-tickets';
import { ITicketBatchRequest } from '../../../../core/interfaces/ticket/ticket-batch-request';
import { CSectionBatches } from './section-batches';

const VFloor: ISectionTickets = {
  sectionId: 's-floor',
  name: 'Floor',
  type: 'general_admission',
  capacity: 1000,
  ticketCount: 400,
  currentBatch: { number: 1, price: 120, quantity: 400, available: 400 },
  batches: [{ number: 1, price: 120, quantity: 400, available: 400 }],
};

const VSeats: ISectionTickets = {
  sectionId: 's-seats',
  name: 'Seats',
  type: 'seated',
  capacity: 300,
  ticketCount: 0,
  currentBatch: null,
  batches: [],
};

describe('CSectionBatches', () => {
  async function FSetup(VInputs: Record<string, unknown>) {
    const VFixture = TestBed.createComponent(CSectionBatches);
    for (const [VName, VValue] of Object.entries(VInputs)) {
      VFixture.componentRef.setInput(VName, VValue);
    }
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const VAdded: ITicketBatchRequest[] = [];
    VFixture.componentInstance.VAdd.subscribe((VRequest) => VAdded.push(VRequest));
    const FType = (VSelector: string, VValue: string) => {
      const VInput = VElement.querySelector(VSelector) as HTMLInputElement;
      VInput.value = VValue;
      VInput.dispatchEvent(new Event('input'));
    };
    const FSubmit = async () => {
      VElement.querySelector('form')!.dispatchEvent(new Event('submit'));
      await VFixture.whenStable();
    };
    const FButton = (VText: string) =>
      [...VElement.querySelectorAll('button')].find(
        (VButton) => VButton.textContent?.trim() === VText,
      ) as HTMLButtonElement;
    return { VFixture, VElement, VAdded, FType, FSubmit, FButton };
  }

  it('lists the batches and adds the next one with the places left', async () => {
    const { VElement, VAdded, FType, FSubmit } = await FSetup({
      section: VFloor,
      published: true,
    });

    expect(VElement.querySelector('tbody')?.textContent).toContain('Batch 1');
    expect(VElement.querySelector('tbody')?.textContent).toContain('On sale');
    expect(VElement.textContent).toContain('Batch 2');
    expect(VElement.textContent).toContain('600 places without tickets');

    await FSubmit();
    expect(VElement.querySelector('#batch-s-floor-price-error')?.textContent?.trim()).toBe(
      'Enter the price of each ticket.',
    );
    expect(VAdded).toEqual([]);

    FType('#batch-s-floor-price', '150');
    FType('#batch-s-floor-quantity', '700');
    await FSubmit();
    expect(VElement.querySelector('#batch-s-floor-quantity-error')?.textContent?.trim()).toBe(
      'Only 600 places are left.',
    );

    FType('#batch-s-floor-quantity', '');
    await FSubmit();
    expect(VAdded).toEqual([{ sectionId: 's-floor', price: 150 }]);
  });

  it('chooses rows of a seated section', async () => {
    const { VFixture, VAdded, FType, FSubmit, FButton } = await FSetup({
      section: VSeats,
      freeRows: ['A', 'B', 'C'],
    });
    FType('#batch-s-seats-price', '200');
    FButton('None').click();
    await FSubmit();
    expect(VFixture.nativeElement.textContent).toContain('Choose at least one row.');

    FButton('A').click();
    FButton('C').click();
    await FSubmit();
    expect(VAdded).toEqual([{ sectionId: 's-seats', price: 200, rows: ['A', 'C'] }]);
    expect(FButton('A').getAttribute('aria-pressed')).toBe('true');
    expect(FButton('B').getAttribute('aria-pressed')).toBe('false');
  });

  it('waits for the rows, and has no form when full or read only', async () => {
    const VLoading = await FSetup({ section: VSeats });
    expect(VLoading.VElement.textContent).toContain('Loading the rows…');
    expect(VLoading.VElement.querySelector('form')).toBeNull();
    TestBed.resetTestingModule();

    const VFull = await FSetup({ section: { ...VFloor, ticketCount: 1000 } });
    expect(VFull.VElement.querySelector('[data-testid="section-full"]')).not.toBeNull();
    expect(VFull.VElement.querySelector('form')).toBeNull();
    TestBed.resetTestingModule();

    const VReadOnly = await FSetup({ section: VFloor, readOnly: true });
    expect(VReadOnly.VElement.querySelector('form')).toBeNull();
  });

  it('shows the error of the last add and ignores a submit while adding', async () => {
    const { VElement, VAdded, FType, FSubmit } = await FSetup({
      section: VFloor,
      adding: true,
      error: "The section doesn't have that many places left.",
    });
    expect(VElement.querySelector('[role="alert"]')?.textContent).toContain('places left');
    FType('#batch-s-floor-price', '150');
    await FSubmit();
    expect(VAdded).toEqual([]);
  });

  it('keeps what was typed when the page reloads, until this section gets tickets', async () => {
    const { VFixture, VElement, FType } = await FSetup({ section: VFloor });
    const FPrice = () => (VElement.querySelector('#batch-s-floor-price') as HTMLInputElement).value;
    FType('#batch-s-floor-price', '150');
    await VFixture.whenStable();

    VFixture.componentRef.setInput('section', { ...VFloor });
    await VFixture.whenStable();
    expect(FPrice()).toBe('150');

    VFixture.componentRef.setInput('section', { ...VFloor, ticketCount: 500 });
    await VFixture.whenStable();
    expect(FPrice()).toBe('');
  });

  it("doesn't say a batch is on sale before the event is published", async () => {
    const { VElement } = await FSetup({ section: VFloor });
    expect(VElement.querySelector('tbody')?.textContent).toContain('Opens first');
    expect(VElement.querySelector('tbody')?.textContent).not.toContain('On sale');
  });
});
