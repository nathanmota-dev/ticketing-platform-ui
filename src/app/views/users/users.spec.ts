import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { IAppError } from '../../core/interfaces/common/app-error';
import { IPagedResponse } from '../../core/interfaces/common/paged-response';
import { IUser } from '../../core/interfaces/user/user';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CUserFacade } from '../../core/services/user-facade';
import { CUsers } from './users';

function FUser(VId: string, VName = `User ${VId}`): IUser {
  return {
    id: VId,
    name: VName,
    email: `${VId}@example.com`,
    roles: ['customer'],
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  };
}

function FPage(VItems: IUser[], VPage = 1, VTotal = VItems.length): IPagedResponse<IUser> {
  return { items: VItems, page: VPage, pageSize: 20, total: VTotal };
}

describe('CUsers', () => {
  async function FSetup(
    VQuery: Record<string, string> = {},
    VList = vi.fn(() => of(FPage([FUser('me', 'Admin Me'), FUser('u2', 'Maria Silva')]))),
    VDelete = vi.fn(() => of(undefined)),
  ) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: CUserFacade, useValue: { MList: VList, MDelete: VDelete } },
        { provide: CAuthFacade, useValue: { VCurrentUser: signal({ id: 'me' }) } },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap(VQuery) } },
        },
      ],
    });
    const VRouter = TestBed.inject(Router);
    const VNavigate = vi.spyOn(VRouter, 'navigate').mockResolvedValue(true);
    const VFixture = TestBed.createComponent(CUsers);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const FButton = (VLabel: string) =>
      (Array.from(VElement.querySelectorAll('button')).find(
        (VButton) => VButton.textContent?.trim() === VLabel || VButton.ariaLabel === VLabel,
      ) ?? null) as HTMLButtonElement | null;
    return { VFixture, VElement, VList, VDelete, VNavigate, FButton };
  }

  it('lists the users, marks the logged-in admin and lets them not delete themselves', async () => {
    const { VElement, VList, FButton } = await FSetup();
    expect(VList).toHaveBeenCalledWith({ search: '', page: 1, pageSize: 20 });
    expect(VElement.querySelectorAll('app-user-row').length).toBe(2);
    expect(FButton('Delete Admin Me, me@example.com')).toBeNull();
    expect(FButton('Delete Maria Silva, u2@example.com')).not.toBeNull();
  });

  it('starts from the search and page in the URL', async () => {
    const { VList, VElement } = await FSetup({ search: 'maria', page: '2' });
    await new Promise((VResolve) => setTimeout(VResolve, 350));
    expect(VList).toHaveBeenCalledWith({ search: 'maria', page: 2, pageSize: 20 });
    expect((VElement.querySelector('#users-search') as HTMLInputElement).value).toBe('maria');
  });

  it('ignores a page in the URL that is not a whole number from 1', async () => {
    const { VList } = await FSetup({ page: '-3' });
    expect(VList).toHaveBeenCalledWith({ search: '', page: 1, pageSize: 20 });
  });

  it('searches after the admin stops typing, back on page 1, and keeps it in the URL', async () => {
    const { VFixture, VElement, VList, VNavigate } = await FSetup({ page: '3' });
    vi.useFakeTimers();
    try {
      const VSearch = VElement.querySelector('#users-search') as HTMLInputElement;
      VSearch.value = 'maria';
      VSearch.dispatchEvent(new Event('input'));
      VFixture.detectChanges();
      expect(VList).not.toHaveBeenCalledWith(expect.objectContaining({ search: 'maria' }));
      await vi.advanceTimersByTimeAsync(300);
      expect(VList).toHaveBeenLastCalledWith({ search: 'maria', page: 1, pageSize: 20 });
      expect(VNavigate).toHaveBeenLastCalledWith(
        [],
        expect.objectContaining({
          queryParams: { search: 'maria', page: null },
          replaceUrl: true,
        }),
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it('offers to clear a search that finds nobody', async () => {
    const { VFixture, VElement, FButton, VList } = await FSetup(
      { search: 'zzz' },
      vi.fn(() => of(FPage([]))),
    );
    await new Promise((VResolve) => setTimeout(VResolve, 350));
    await VFixture.whenStable();
    expect(VElement.textContent).toContain('No user matches this search.');
    FButton('Clear search')!.click();
    await VFixture.whenStable();
    expect(VList).toHaveBeenLastCalledWith({ search: '', page: 1, pageSize: 20 });
  });

  it('shows the error and tries again', async () => {
    const VError: IAppError = {
      status: 0,
      code: null,
      message: 'Something went wrong. Please try again.',
    };
    const VList = vi
      .fn()
      .mockReturnValueOnce(throwError(() => VError))
      .mockReturnValue(of(FPage([FUser('u2')])));
    const { VFixture, VElement, FButton } = await FSetup({}, VList);
    expect(VElement.querySelector('[role="alert"]')?.textContent).toContain(VError.message);
    FButton('Try again')!.click();
    await VFixture.whenStable();
    expect(VElement.querySelectorAll('app-user-row').length).toBe(1);
  });

  it('opens the new and edit pages', async () => {
    const { FButton, VNavigate } = await FSetup();
    FButton('New User')!.click();
    FButton('Edit Maria Silva, u2@example.com')!.click();
    const VState = { state: { listUrl: TestBed.inject(Router).url } };
    expect(VNavigate).toHaveBeenCalledWith(['/admin/users/new'], VState);
    expect(VNavigate).toHaveBeenCalledWith(['/admin/users', 'u2', 'edit'], VState);
  });

  it('deletes a user after confirming, once, and reloads the list', async () => {
    const VResult = new Subject<undefined>();
    const VDelete = vi.fn(() => VResult);
    const { VFixture, VElement, FButton, VList } = await FSetup(undefined, undefined, VDelete);
    FButton('Delete Maria Silva, u2@example.com')!.click();
    await VFixture.whenStable();
    expect(VElement.querySelector('[role="alertdialog"] h2')?.textContent).toBe(
      'Delete Maria Silva?',
    );
    expect(VElement.querySelector('[role="alertdialog"] p')?.textContent).toContain(
      'u2@example.com loses access right away',
    );

    FButton('Delete User')!.click();
    FButton('Delete User')!.click();
    await VFixture.whenStable();
    expect(VDelete).toHaveBeenCalledTimes(1);
    expect(VDelete).toHaveBeenCalledWith('u2');

    VResult.next(undefined);
    VResult.complete();
    await VFixture.whenStable();
    expect(VElement.querySelector('[role="alertdialog"]')).toBeNull();
    expect(VList).toHaveBeenCalledTimes(2);
  });

  it('closes the dialog without deleting on Cancel', async () => {
    const { VFixture, VElement, FButton, VDelete } = await FSetup();
    FButton('Delete Maria Silva, u2@example.com')!.click();
    await VFixture.whenStable();
    FButton('Cancel')!.click();
    await VFixture.whenStable();
    expect(VElement.querySelector('[role="alertdialog"]')).toBeNull();
    expect(VDelete).not.toHaveBeenCalled();
  });

  it('keeps the dialog open with the reason when the delete fails', async () => {
    const VError: IAppError = {
      status: 409,
      code: 'LastAdmin',
      message: 'The platform needs at least one admin.',
    };
    const { VFixture, VElement, FButton } = await FSetup(
      undefined,
      undefined,
      vi.fn(() => throwError(() => VError)),
    );
    FButton('Delete Maria Silva, u2@example.com')!.click();
    await VFixture.whenStable();
    FButton('Delete User')!.click();
    await VFixture.whenStable();
    expect(VElement.querySelector('[role="alertdialog"] [role="alert"]')?.textContent?.trim()).toBe(
      VError.message,
    );
    expect(FButton('Delete User')!.disabled).toBe(false);
  });

  it('goes back a page after deleting the only user of the last page', async () => {
    const VList = vi.fn(() => of(FPage([FUser('u21')], 2, 21)));
    const { VFixture, FButton, VNavigate } = await FSetup({ page: '2' }, VList);
    FButton('Delete User u21, u21@example.com')!.click();
    await VFixture.whenStable();
    FButton('Delete User')!.click();
    await VFixture.whenStable();
    expect(VList).toHaveBeenLastCalledWith({ search: '', page: 1, pageSize: 20 });
    expect(VNavigate).toHaveBeenLastCalledWith(
      [],
      expect.objectContaining({
        queryParams: { search: null, page: null },
      }),
    );
  });
});
