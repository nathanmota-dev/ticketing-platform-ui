import { TestBed } from '@angular/core/testing';
import { IVenueSummary } from '../../../../core/interfaces/venue/venue-summary';
import { CVenueCard } from './venue-card';

const VVenueMock: IVenueSummary = {
  id: 'v1',
  name: 'Allianz Parque',
  address: 'Av. Francisco Matarazzo, 1705',
  city: 'São Paulo',
  state: 'SP',
  country: 'Brasil',
  capacity: 2000,
  createdById: 'u1',
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

describe('CVenueCard', () => {
  async function FSetup(VEditable: boolean) {
    const VFixture = TestBed.createComponent(CVenueCard);
    VFixture.componentRef.setInput('venue', VVenueMock);
    VFixture.componentRef.setInput('editable', VEditable);
    await VFixture.whenStable();
    return { VFixture, VElement: VFixture.nativeElement as HTMLElement };
  }

  it('shows the venue, its address and capacity, and opens for editing', async () => {
    const { VFixture, VElement } = await FSetup(true);
    const VOpen = vi.fn();
    VFixture.componentInstance.VOpen.subscribe(VOpen);

    expect(VElement.querySelector('h3')?.textContent?.trim()).toBe('Allianz Parque');
    expect(VElement.textContent).toContain('Av. Francisco Matarazzo, 1705 · São Paulo, SP');
    expect(VElement.textContent).toContain('2,000 capacity');
    expect(VElement.querySelector('app-badge')).toBeNull();
    const VButton = VElement.querySelector('button') as HTMLButtonElement;
    expect(VButton.textContent?.trim()).toBe('Edit');
    VButton.click();
    expect(VOpen).toHaveBeenCalledOnce();
  });

  it('marks a venue the user cannot change as read only', async () => {
    const { VElement } = await FSetup(false);
    expect(VElement.querySelector('app-badge')?.textContent?.trim()).toBe('Read only');
    expect(VElement.querySelector('button')?.textContent?.trim()).toBe('View');
  });
});
