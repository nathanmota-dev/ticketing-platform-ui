import { TestBed } from '@angular/core/testing';
import { ISectionOffer } from '../../models/section-offer';
import { CSectionCard } from './section-card';

const VAvailableOffer: ISectionOffer = {
  sectionId: 'sec-1',
  name: 'Lower Seats',
  type: 'seated',
  batchCode: '01',
  stubTypeLabel: 'SEATED',
  typeSubtitle: 'Numbered seats',
  batchHint: 'Batch 1 of 2',
  available: 312,
  availabilityLabel: '312 tickets available',
  lowStock: false,
  price: 280,
  actionLabel: 'Choose Seats',
  soldOut: false,
  disabled: false,
};

describe('CSectionCard', () => {
  it('renders batch, section details, price and emits select on click', async () => {
    const VFixture = TestBed.createComponent(CSectionCard);
    VFixture.componentRef.setInput('offer', VAvailableOffer);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    const VSelected: ISectionOffer[] = [];
    VFixture.componentInstance.VSelect.subscribe((VOffer) => VSelected.push(VOffer));

    expect(VElement.textContent).toContain('01');
    expect(VElement.textContent).toContain('SEATED');
    expect(VElement.textContent).toContain('Lower Seats');
    expect(VElement.textContent).toContain('312 tickets available');
    expect(VElement.textContent).toContain('280');

    (VElement.querySelector('button') as HTMLButtonElement).click();
    expect(VSelected).toEqual([VAvailableOffer]);
  });

  it('disables the button and renders muted styling when sold out', async () => {
    const VFixture = TestBed.createComponent(CSectionCard);
    VFixture.componentRef.setInput('offer', {
      ...VAvailableOffer,
      batchCode: '—',
      available: 0,
      availabilityLabel: 'Sold out',
      price: null,
      actionLabel: 'Sold Out',
      soldOut: true,
      disabled: true,
    });
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    const VButton = VElement.querySelector('button') as HTMLButtonElement;
    expect(VButton.disabled).toBe(true);
    expect(VElement.querySelector('article')?.className).toContain('opacity-50');
  });
});
