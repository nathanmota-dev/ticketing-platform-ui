import { TestBed } from '@angular/core/testing';
import { ISectionTickets } from '../../../../core/interfaces/ticket/section-tickets';
import { CGeneralAdmissionPicker } from './general-admission-picker';

const VFloorSection: ISectionTickets = {
  sectionId: 'sec-floor',
  name: 'Floor',
  type: 'general_admission',
  capacity: 500,
  ticketCount: 500,
  currentBatch: { number: 1, price: 180, quantity: 500, available: 4 },
  batches: [{ number: 1, price: 180, quantity: 500, available: 4 }],
};

describe('CGeneralAdmissionPicker', () => {
  it('emits incremented and decremented quantities within stock and cap limits', async () => {
    const VFixture = TestBed.createComponent(CGeneralAdmissionPicker);
    const VChanges: number[] = [];
    VFixture.componentInstance.VQuantityChange.subscribe((VValue) => VChanges.push(VValue));
    VFixture.componentRef.setInput('section', VFloorSection);
    VFixture.componentRef.setInput('quantity', 2);
    VFixture.componentRef.setInput('remainingCap', 2);
    await VFixture.whenStable();

    const VElement = VFixture.nativeElement as HTMLElement;
    const VDec = VElement.querySelector('button[aria-label="Decrease quantity"]') as HTMLButtonElement;
    const VInc = VElement.querySelector('button[aria-label="Increase quantity"]') as HTMLButtonElement;

    VInc.click();
    VDec.click();

    expect(VChanges).toEqual([3, 1]);
  });

  it('disables increase when remaining booking cap is zero', async () => {
    const VFixture = TestBed.createComponent(CGeneralAdmissionPicker);
    VFixture.componentRef.setInput('section', VFloorSection);
    VFixture.componentRef.setInput('quantity', 2);
    VFixture.componentRef.setInput('remainingCap', 0);
    await VFixture.whenStable();

    const VElement = VFixture.nativeElement as HTMLElement;
    const VInc = VElement.querySelector('button[aria-label="Increase quantity"]') as HTMLButtonElement;
    expect(VInc.disabled).toBe(true);
  });
});
