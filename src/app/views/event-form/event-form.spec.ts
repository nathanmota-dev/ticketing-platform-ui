import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { CDatePicker } from '../../core/components/date-picker/date-picker';
import { CSelect } from '../../core/components/select/select';
import { IAppError } from '../../core/interfaces/common/app-error';
import { IEvent } from '../../core/interfaces/event/event';
import { CEventFacade } from '../../core/services/event-facade';
import { CVenueFacade } from '../../core/services/venue-facade';
import { FFromLocalInput } from '../../features/event-form/models/event-draft';
import { CEventForm } from './event-form';

const VEventMock: IEvent = {
  id: 'e1',
  name: 'Rock in Rio Warm-up',
  description: null,
  category: 'Concert',
  startsAt: FFromLocalInput('2099-07-05T18:00'),
  endsAt: null,
  status: 'draft',
  organizerId: 'me',
  venue: {
    id: 'v1',
    name: 'Jeunesse Arena',
    city: 'Rio de Janeiro',
    state: 'RJ',
    country: 'Brasil',
  },
  flyerKey: 'uploads/me/old.png',
  flyerUrl: 'https://cdn.example.com/old.png',
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

const VVenuesPage = {
  items: [{ id: 'v1', name: 'Jeunesse Arena', city: 'Rio de Janeiro' }],
  page: 1,
  pageSize: 100,
  total: 1,
};

interface ISetupOptions {
  id?: string;
  event?: IEvent;
  facade?: Record<string, unknown>;
}

describe('CEventForm', () => {
  beforeAll(() => {
    if (!HTMLElement.prototype.scrollIntoView) {
      HTMLElement.prototype.scrollIntoView = vi.fn();
    }
    if (typeof ResizeObserver === 'undefined') {
      globalThis.ResizeObserver = class {
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
      };
    }
  });

  async function FSetup({ id, event = VEventMock, facade = {} }: ISetupOptions = {}) {
    const VFacade = {
      MGet: vi.fn(() => of(event)),
      MCreate: vi.fn(() => of(event)),
      MUpdate: vi.fn(() => of(event)),
      ...facade,
    };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: CEventFacade, useValue: VFacade },
        { provide: CVenueFacade, useValue: { MList: vi.fn(() => of(VVenuesPage)) } },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap(id ? { id } : {}) } },
        },
      ],
    });
    const VNavigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const VFixture = TestBed.createComponent(CEventForm);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    const FSet = (VSelector: string, VValue: string, VEventName = 'input') => {
      const VField = VElement.querySelector(VSelector) as HTMLInputElement | HTMLSelectElement;
      VField.value = VValue;
      VField.dispatchEvent(new Event(VEventName));
    };
    const FSubmit = async () => {
      VElement.querySelector('form')!.dispatchEvent(new Event('submit'));
      await VFixture.whenStable();
    };
    const FText = (VSelector: string) => VElement.querySelector(VSelector)?.textContent?.trim();
    return { VFixture, VElement, VFacade, VNavigate, FSet, FSubmit, FText };
  }

  it('checks the fields before creating', async () => {
    const { VFacade, FSubmit, FText } = await FSetup();
    expect(FText('h1')).toBe('New Event');
    await FSubmit();

    expect(FText('#event-name-error')).toBe('Enter the event name.');
    expect(FText('#event-venue-error')).toBe('Choose a venue.');
    expect(VFacade.MCreate).not.toHaveBeenCalled();
  });

  it('creates a draft without a flyer and goes on to its tickets', async () => {
    const { VFixture, VFacade, VNavigate, FSet, FSubmit } = await FSetup();
    const [VCategory, VVenue] = VFixture.debugElement
      .queryAll(By.directive(CSelect))
      .map((VDebug) => VDebug.componentInstance as CSelect);
    const [VStartsAt] = VFixture.debugElement
      .queryAll(By.directive(CDatePicker))
      .map((VDebug) => VDebug.componentInstance as CDatePicker);

    FSet('#event-name', 'Rock in Rio Warm-up');
    VCategory.VValue.set('Concert');
    VVenue.VValue.set('v1');
    VStartsAt.VValue.set('2099-07-05T18:00');
    await VFixture.whenStable();
    await FSubmit();

    expect(VFacade.MCreate).toHaveBeenCalledWith(
      {
        name: 'Rock in Rio Warm-up',
        category: 'Concert',
        venueId: 'v1',
        startsAt: FFromLocalInput('2099-07-05T18:00'),
        endsAt: null,
        description: null,
        flyerKey: null,
      },
      null,
    );
    expect(VNavigate).toHaveBeenCalledWith('/organizer/events/e1/tickets');
  });

  it('refuses a flyer the API would refuse, before saving', async () => {
    const { VFixture, VElement, FText } = await FSetup();
    const VInput = VElement.querySelector('[data-testid="flyer-input"]') as HTMLInputElement;
    Object.defineProperty(VInput, 'files', {
      value: [new File(['x'], 'flyer.gif', { type: 'image/gif' })],
    });
    VInput.dispatchEvent(new Event('change'));
    await VFixture.whenStable();

    expect(FText('#flyer-error')).toBe('The file must be a JPEG, PNG or WebP image.');
  });

  it('loads an event and saves it keeping its flyer', async () => {
    const { VFacade, VElement, FSet, FSubmit, FText } = await FSetup({ id: 'e1' });
    expect(FText('h1')).toBe('Edit Event');
    expect((VElement.querySelector('#event-name') as HTMLInputElement).value).toBe(
      'Rock in Rio Warm-up',
    );
    expect(VElement.querySelector('app-flyer-picker img')?.getAttribute('src')).toBe(
      'https://cdn.example.com/old.png',
    );

    FSet('#event-name', 'Rock in Rio Warm-up II');
    await FSubmit();
    expect(VFacade.MUpdate).toHaveBeenCalledWith(
      'e1',
      expect.objectContaining({ name: 'Rock in Rio Warm-up II', flyerKey: 'uploads/me/old.png' }),
      null,
    );
  });

  it('shows the steps for a draft and saves it before its tickets', async () => {
    const { VElement, VNavigate, FSubmit } = await FSetup({ id: 'e1' });
    expect(VElement.querySelector('app-event-steps')).not.toBeNull();
    expect(VElement.querySelector('button[type="submit"]')?.textContent?.trim()).toBe(
      'Save & Continue',
    );
    await FSubmit();
    expect(VNavigate).toHaveBeenCalledWith('/organizer/events/e1/tickets');
  });

  it('saves a published event and goes back to its page, without steps or delete', async () => {
    const VPublished = { ...VEventMock, status: 'published' as const };
    const { VElement, VNavigate, FSubmit } = await FSetup({
      id: 'e1',
      event: VPublished,
      facade: { MUpdate: vi.fn(() => of(VPublished)) },
    });
    expect(VElement.querySelector('app-event-steps')).toBeNull();
    expect(VElement.textContent).not.toContain('Delete Draft');
    expect(VElement.querySelector('button[type="submit"]')?.textContent?.trim()).toBe(
      'Save Changes',
    );
    await FSubmit();
    expect(VNavigate).toHaveBeenCalledWith('/organizer/events/e1');
  });

  it('deletes a draft after confirming, and shows why it failed', async () => {
    const VError: IAppError = {
      status: 409,
      code: 'InvalidEventStatus',
      message: "The event's status doesn't allow this action.",
    };
    const VDelete = vi
      .fn()
      .mockReturnValueOnce(throwError(() => VError))
      .mockReturnValueOnce(of(undefined));
    const { VFixture, VElement, VNavigate } = await FSetup({
      id: 'e1',
      facade: { MDelete: VDelete },
    });
    const FButton = (VText: string) =>
      [...VElement.querySelectorAll('button')].find(
        (VButton) => VButton.textContent?.trim() === VText,
      ) as HTMLButtonElement;

    FButton('Delete Draft').click();
    await VFixture.whenStable();
    const FConfirm = () =>
      VElement.querySelector('[role="alertdialog"] button[variant="danger"]') as HTMLButtonElement;
    FConfirm().click();
    await VFixture.whenStable();
    expect(VElement.querySelector('[role="alertdialog"] [role="alert"]')?.textContent).toContain(
      "doesn't allow this action",
    );
    expect(VNavigate).not.toHaveBeenCalled();

    FConfirm().click();
    await VFixture.whenStable();
    expect(VDelete).toHaveBeenCalledTimes(2);
    expect(VNavigate).toHaveBeenCalledWith('/organizer/events');
    expect(VFixture.componentInstance.MHasUnsavedChanges()).toBe(false);
  });

  it('leaves with Cancel without saving', async () => {
    const { VFixture, VElement, VFacade, VNavigate, FSet } = await FSetup({ id: 'e1' });
    FSet('#event-name', 'Changed');
    const VCancel = [...VElement.querySelectorAll('button')].find(
      (VButton) => VButton.textContent?.trim() === 'Cancel',
    ) as HTMLButtonElement;
    VCancel.click();
    await VFixture.whenStable();
    expect(VFacade.MUpdate).not.toHaveBeenCalled();
    expect(VNavigate).toHaveBeenCalledWith('/organizer/events');
  });

  it('opens a cancelled event read only', async () => {
    const { VElement } = await FSetup({ id: 'e1', event: { ...VEventMock, status: 'cancelled' } });
    expect((VElement.querySelector('fieldset') as HTMLFieldSetElement).disabled).toBe(true);
    expect((VElement.querySelector('#event-category') as HTMLButtonElement).disabled).toBe(true);
    expect((VElement.querySelector('#event-venue') as HTMLButtonElement).disabled).toBe(true);
    expect((VElement.querySelector('#event-starts-at') as HTMLButtonElement).disabled).toBe(true);
    expect((VElement.querySelector('#event-ends-at') as HTMLButtonElement).disabled).toBe(true);
    expect(VElement.querySelector('button[type="submit"]')).toBeNull();
    expect(VElement.querySelector('app-listing-preview app-badge')?.textContent?.trim()).toBe(
      'Cancelled',
    );
  });

  it('shows an API field error next to its field', async () => {
    const VError: IAppError = {
      status: 400,
      code: 'InvalidParameters',
      message: 'One or more fields are invalid.',
      errors: { startsAt: ['The event must start in the future.'] },
    };
    const { FSubmit, FText } = await FSetup({
      id: 'e1',
      facade: { MUpdate: vi.fn(() => throwError(() => VError)) },
    });
    await FSubmit();
    expect(FText('#event-starts-at-error')).toBe('The event must start in the future.');
  });

  it('says the event was not found for a 404 with no API code, with a way back', async () => {
    const VError: IAppError = {
      status: 404,
      code: null,
      message: 'Something went wrong. Please try again.',
    };
    const { VElement, VNavigate, FText } = await FSetup({
      id: 'abc',
      facade: { MGet: vi.fn(() => throwError(() => VError)) },
    });
    expect(FText('[role="alert"] p')).toBe('Event not found.');
    expect(VElement.textContent).not.toContain('Saved as a draft');
    (VElement.querySelector('[role="alert"] button') as HTMLButtonElement).click();
    expect(VNavigate).toHaveBeenCalledWith('/organizer/events');
  });

  it('has no unsaved changes until a field or the flyer changes', async () => {
    const { VFixture, FSet } = await FSetup({ id: 'e1' });
    const VForm = VFixture.componentInstance;
    expect(VForm.MHasUnsavedChanges()).toBe(false);
    FSet('#event-name', 'Another name');
    expect(VForm.MHasUnsavedChanges()).toBe(true);
    FSet('#event-name', VEventMock.name);
    expect(VForm.MHasUnsavedChanges()).toBe(false);
    VForm.MPickFlyer(new File(['x'], 'flyer.png', { type: 'image/png' }));
    expect(VForm.MHasUnsavedChanges()).toBe(true);
  });

  it('has no unsaved changes once saved, so leaving does not ask', async () => {
    const { VFixture, FSet, FSubmit } = await FSetup({ id: 'e1' });
    FSet('#event-name', 'Another name');
    await FSubmit();
    expect(VFixture.componentInstance.MHasUnsavedChanges()).toBe(false);
  });

  it('asks the browser to confirm a reload only with unsaved changes', async () => {
    const { VFixture, FSet } = await FSetup();
    const FUnload = () => {
      const VEvent = new Event('beforeunload', { cancelable: true });
      window.dispatchEvent(VEvent);
      return VEvent.defaultPrevented;
    };
    expect(FUnload()).toBe(false);
    FSet('#event-name', 'Something typed');
    expect(FUnload()).toBe(true);
    VFixture.destroy();
  });

  it('tells apart venues with the same name and city by their address', async () => {
    TestBed.overrideProvider(CVenueFacade, {
      useValue: {
        MList: vi.fn(() =>
          of({
            items: [
              { id: 'v1', name: 'Arena', city: 'Recife', address: 'Rua A, 1' },
              { id: 'v2', name: 'Arena', city: 'Recife', address: 'Rua B, 2' },
              { id: 'v3', name: 'Arena', city: 'Natal', address: 'Rua C, 3' },
            ],
            page: 1,
            pageSize: 100,
            total: 3,
          }),
        ),
      },
    });
    const { VFixture, VElement } = await FSetup();
    (VElement.querySelector('#event-venue') as HTMLButtonElement).click();
    await VFixture.whenStable();
    const VLabels = Array.from(document.querySelectorAll<HTMLElement>('hlm-select-item')).map(
      (VOption) => VOption.textContent?.trim(),
    );
    expect(VLabels).toEqual([
      'Arena · Recife · Rua A, 1',
      'Arena · Recife · Rua B, 2',
      'Arena · Natal',
    ]);
    document.querySelectorAll('.cdk-overlay-container').forEach((VContainer) => {
      VContainer.innerHTML = '';
    });
  });
});
