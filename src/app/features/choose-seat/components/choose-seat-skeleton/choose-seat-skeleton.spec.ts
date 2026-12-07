import { TestBed } from '@angular/core/testing';
import { CChooseSeatSkeleton } from './choose-seat-skeleton';

describe('CChooseSeatSkeleton', () => {
  it('renders an accessible skeleton for seat selection', async () => {
    const VFixture = TestBed.createComponent(CChooseSeatSkeleton);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    expect(VElement.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(VElement.querySelector('.sr-only')?.textContent?.trim()).toBe('Loading seat map…');
    expect(VElement.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(0);
  });
});
