import { TestBed } from '@angular/core/testing';
import { CAddVenueCard } from './add-venue-card';

describe('CAddVenueCard', () => {
  it('emits add when clicked', async () => {
    const VFixture = TestBed.createComponent(CAddVenueCard);
    await VFixture.whenStable();
    const VAdd = vi.fn();
    VFixture.componentInstance.VAdd.subscribe(VAdd);
    const VButton = (VFixture.nativeElement as HTMLElement).querySelector('button')!;
    expect(VButton.textContent).toContain('Add a venue');
    VButton.click();
    expect(VAdd).toHaveBeenCalledOnce();
  });
});
