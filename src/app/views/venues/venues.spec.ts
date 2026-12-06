import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { TRole } from '../../core/interfaces/user/role';
import { IVenueSummary } from '../../core/interfaces/venue/venue-summary';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CVenueFacade } from '../../core/services/venue-facade';
import { CVenues } from './venues';

function FVenue(VId: string, VCreatedById: string): IVenueSummary {
  return {
    id: VId,
    name: `Venue ${VId}`,
    address: 'Rua A, 100',
    city: 'Recife',
    state: 'PE',
    country: 'Brasil',
    capacity: 500,
    createdById: VCreatedById,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  };
}

describe('CVenues', () => {
  async function FSetup(VRoles: TRole[] = ['organizer']) {
    const VList = vi.fn(() =>
      of({
        items: [FVenue('v1', 'me'), FVenue('v2', 'someone-else')],
        page: 1,
        pageSize: 20,
        total: 2,
      }),
    );
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: CVenueFacade, useValue: { MList: VList } },
        {
          provide: CAuthFacade,
          useValue: {
            VCurrentUser: signal({ id: 'me' }),
            MHasRole: (...VAllowed: TRole[]) => VAllowed.some((VRole) => VRoles.includes(VRole)),
          },
        },
      ],
    });
    const VNavigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const VFixture = TestBed.createComponent(CVenues);
    await VFixture.whenStable();
    return { VFixture, VElement: VFixture.nativeElement as HTMLElement, VList, VNavigate };
  }

  it('lets an organizer edit only the venues they created', async () => {
    const { VElement, VList } = await FSetup();
    expect(VList).toHaveBeenCalledWith({ search: '', city: '', page: 1, pageSize: 20 });
    const VActions = Array.from(VElement.querySelectorAll('app-venue-card button')).map((VButton) =>
      VButton.textContent?.trim(),
    );
    expect(VActions).toEqual(['Edit', 'View']);
    expect(VElement.querySelector('app-add-venue-card')).not.toBeNull();
  });

  it('lets an admin edit every venue', async () => {
    const { VElement } = await FSetup(['admin']);
    const VActions = Array.from(VElement.querySelectorAll('app-venue-card button')).map((VButton) =>
      VButton.textContent?.trim(),
    );
    expect(VActions).toEqual(['Edit', 'Edit']);
  });

  it('searches by name after the user stops typing', async () => {
    const { VFixture, VElement, VList } = await FSetup();
    vi.useFakeTimers();
    try {
      const VSearch = VElement.querySelector('#venues-search') as HTMLInputElement;
      VSearch.value = 'arena';
      VSearch.dispatchEvent(new Event('input'));
      VFixture.detectChanges();
      expect(VList).toHaveBeenCalledTimes(1);

      vi.advanceTimersByTime(300);
      expect(VList).toHaveBeenLastCalledWith({ search: 'arena', city: '', page: 1, pageSize: 20 });
    } finally {
      vi.useRealTimers();
    }
  });

  it('opens a venue and the new venue form', async () => {
    const { VElement, VNavigate } = await FSetup();
    (VElement.querySelector('app-venue-card button') as HTMLButtonElement).click();
    expect(VNavigate).toHaveBeenCalledWith(['/organizer/venues', 'v1', 'edit']);
    (VElement.querySelector('app-add-venue-card button') as HTMLButtonElement).click();
    expect(VNavigate).toHaveBeenCalledWith(['/organizer/venues/new']);
  });
});
