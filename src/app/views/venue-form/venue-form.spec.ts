import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { IAppError } from '../../core/interfaces/common/app-error';
import { TRole } from '../../core/interfaces/user/role';
import { IVenue } from '../../core/interfaces/venue/venue';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CVenueFacade } from '../../core/services/venue-facade';
import { CVenueForm } from './venue-form';

const VVenueMock: IVenue = {
  id: 'v1',
  name: 'Arena Norte',
  address: 'Rua A, 100',
  city: 'Recife',
  state: 'PE',
  country: 'Brasil',
  capacity: 800,
  createdById: 'me',
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  sections: [{ id: 's1', name: 'Floor', type: 'general_admission', capacity: 800, rows: [] }],
};

interface ISetupOptions {
  id?: string;
  roles?: TRole[];
  venue?: IVenue;
  facade?: Record<string, unknown>;
}

describe('CVenueForm', () => {
  async function FSetup({
    id,
    roles = ['organizer'],
    venue = VVenueMock,
    facade = {},
  }: ISetupOptions = {}) {
    const VFacade = {
      MGet: vi.fn(() => of(venue)),
      MCreate: vi.fn(() => of(venue)),
      MUpdateWithSections: vi.fn(() => of(venue)),
      ...facade,
    };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: CVenueFacade, useValue: VFacade },
        {
          provide: CAuthFacade,
          useValue: {
            VCurrentUser: signal({ id: 'me' }),
            MHasRole: (...VAllowed: TRole[]) => VAllowed.some((VRole) => roles.includes(VRole)),
          },
        },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap(id ? { id } : {}) } },
        },
      ],
    });
    const VNavigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const VFixture = TestBed.createComponent(CVenueForm);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    const FType = (VSelector: string, VValue: string) => {
      const VInput = VElement.querySelector(VSelector) as HTMLInputElement;
      VInput.value = VValue;
      VInput.dispatchEvent(new Event('input'));
      VFixture.detectChanges();
    };
    const FSubmit = async () => {
      VElement.querySelector('form')!.dispatchEvent(new Event('submit'));
      await VFixture.whenStable();
    };
    const FText = (VSelector: string) => VElement.querySelector(VSelector)?.textContent?.trim();
    return { VFixture, VElement, VFacade, VNavigate, FType, FSubmit, FText };
  }

  it('checks the fields before creating', async () => {
    const { VFacade, FSubmit, FText } = await FSetup();
    expect(FText('h1')).toBe('New Venue');
    await FSubmit();

    expect(FText('#venue-name-error')).toBe('Enter the name.');
    expect(VFacade.MCreate).not.toHaveBeenCalled();
  });

  it('creates the venue with its sections and goes back to the list', async () => {
    const { VElement, VFacade, VNavigate, FType, FSubmit } = await FSetup();
    FType('#venue-name', 'Arena Norte');
    FType('#venue-address', 'Rua A, 100');
    FType('#venue-city', 'Recife');
    FType('#venue-state', 'PE');
    FType('#venue-country', 'Brasil');
    FType('input[id$="-name"]:not(#venue-name)', 'Floor');
    FType('input[id$="-capacity"]', '800');
    await FSubmit();

    expect(VFacade.MCreate).toHaveBeenCalledWith({
      name: 'Arena Norte',
      address: 'Rua A, 100',
      city: 'Recife',
      state: 'PE',
      country: 'Brasil',
      sections: [{ name: 'Floor', type: 'general_admission', capacity: 800 }],
    });
    expect(VNavigate).toHaveBeenCalledWith('/organizer/venues');
    expect(VElement.querySelector('[data-testid="venue-total"]')?.textContent?.trim()).toBe('800');
  });

  it('loads a venue and saves only what changed', async () => {
    const { VElement, VFacade, FType, FSubmit, FText } = await FSetup({ id: 'v1' });
    expect(VFacade.MGet).toHaveBeenCalledWith('v1');
    expect(FText('h1')).toBe('Edit Venue');
    expect((VElement.querySelector('#venue-name') as HTMLInputElement).value).toBe('Arena Norte');

    FType('#venue-name', 'Arena Norte 2');
    await FSubmit();
    expect(VFacade.MUpdateWithSections).toHaveBeenCalledWith(
      'v1',
      {
        name: 'Arena Norte 2',
        address: 'Rua A, 100',
        city: 'Recife',
        state: 'PE',
        country: 'Brasil',
      },
      { created: [], updated: [], removedIds: [] },
    );
  });

  it('opens a venue someone else created read only', async () => {
    const { VElement, FText } = await FSetup({
      id: 'v1',
      venue: { ...VVenueMock, createdById: 'someone-else' },
    });
    expect(FText('h1')).toBe('Arena Norte');
    expect((VElement.querySelector('fieldset') as HTMLFieldSetElement).disabled).toBe(true);
    expect(VElement.querySelector('button[type="submit"]')).toBeNull();
  });

  it('shows a conflict from the API above the actions', async () => {
    const VError: IAppError = {
      status: 409,
      code: 'SectionHasTickets',
      message: 'The section has tickets.',
    };
    const { FSubmit, FText } = await FSetup({
      id: 'v1',
      facade: { MUpdateWithSections: vi.fn(() => throwError(() => VError)) },
    });
    await FSubmit();
    expect(FText('[role="alert"]')).toBe('The section has tickets.');
  });

  it('says the venue was not found for a 404 with no API code', async () => {
    const VError: IAppError = {
      status: 404,
      code: null,
      message: 'Something went wrong. Please try again.',
    };
    const { FText } = await FSetup({
      id: 'abc',
      facade: { MGet: vi.fn(() => throwError(() => VError)) },
    });
    expect(FText('[role="alert"]')).toBe('Venue not found.');
  });

  it('has no unsaved changes until the form changes', async () => {
    const { VFixture, FType } = await FSetup({ id: 'v1' });
    const VForm = VFixture.componentInstance;
    expect(VForm.MHasUnsavedChanges()).toBe(false);
    FType('#venue-name', 'Arena Norte 2');
    expect(VForm.MHasUnsavedChanges()).toBe(true);
    FType('#venue-name', 'Arena Norte');
    expect(VForm.MHasUnsavedChanges()).toBe(false);
  });

  it('counts a new venue as changed once something is typed', async () => {
    const { VFixture, FType } = await FSetup();
    const VForm = VFixture.componentInstance;
    expect(VForm.MHasUnsavedChanges()).toBe(false);
    FType('#venue-name', 'Arena Sul');
    expect(VForm.MHasUnsavedChanges()).toBe(true);
  });

  it('has no unsaved changes once saved, so leaving does not ask', async () => {
    const { VFixture, FType, FSubmit } = await FSetup({ id: 'v1' });
    FType('#venue-name', 'Arena Norte 2');
    await FSubmit();
    expect(VFixture.componentInstance.MHasUnsavedChanges()).toBe(false);
  });

  it('does not count a read-only venue as changed', async () => {
    const { VFixture } = await FSetup({
      id: 'v1',
      venue: { ...VVenueMock, createdById: 'someone-else' },
    });
    expect(VFixture.componentInstance.MHasUnsavedChanges()).toBe(false);
  });

  describe('delete', () => {
    const FButton = (VElement: HTMLElement, VText: string) =>
      [...VElement.querySelectorAll('button')].find(
        (VButton) => VButton.textContent?.trim() === VText,
      ) as HTMLButtonElement | undefined;

    it('is offered only on a venue the user can change', async () => {
      const VNew = await FSetup();
      expect(FButton(VNew.VElement, 'Delete Venue')).toBeUndefined();
      TestBed.resetTestingModule();

      const VOthers = await FSetup({ id: 'v1', venue: { ...VVenueMock, createdById: 'someone' } });
      expect(FButton(VOthers.VElement, 'Delete Venue')).toBeUndefined();
    });

    it('deletes after confirming, and explains when the venue has upcoming events', async () => {
      const VError: IAppError = {
        status: 409,
        code: 'VenueHasUpcomingEvents',
        message:
          'This venue has upcoming events. It can be deleted once they are over or cancelled.',
      };
      const VDelete = vi
        .fn()
        .mockReturnValueOnce(throwError(() => VError))
        .mockReturnValueOnce(of(undefined));
      const { VFixture, VElement, VNavigate } = await FSetup({
        id: 'v1',
        facade: { MDelete: VDelete },
      });

      FButton(VElement, 'Delete Venue')!.click();
      await VFixture.whenStable();
      FButton(VElement, 'Delete Venue')!.click();
      expect(VDelete).not.toHaveBeenCalled();
      const FConfirm = () =>
        VElement.querySelector(
          '[role="alertdialog"] button[variant="danger"]',
        ) as HTMLButtonElement;
      FConfirm().click();
      await VFixture.whenStable();
      expect(VElement.querySelector('[role="alertdialog"] [role="alert"]')?.textContent).toContain(
        'upcoming events',
      );
      expect(VNavigate).not.toHaveBeenCalled();

      FConfirm().click();
      await VFixture.whenStable();
      expect(VDelete).toHaveBeenCalledWith('v1');
      expect(VNavigate).toHaveBeenCalledWith('/organizer/venues');
    });
  });

  it('adds a section and leaves with Cancel without saving', async () => {
    const { VFixture, VElement, VFacade, VNavigate } = await FSetup({ id: 'v1' });
    const FButton = (VText: string) =>
      [...VElement.querySelectorAll('button')].find((VButton) =>
        VButton.textContent?.trim().endsWith(VText),
      ) as HTMLButtonElement;

    FButton('Add Section').click();
    await VFixture.whenStable();
    FButton('Cancel').click();
    await VFixture.whenStable();

    expect(VFacade.MUpdateWithSections).not.toHaveBeenCalled();
    expect(VNavigate).toHaveBeenCalledWith('/organizer/venues');
  });
});
