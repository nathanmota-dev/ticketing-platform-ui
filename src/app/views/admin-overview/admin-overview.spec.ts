import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { IAppError } from '../../core/interfaces/common/app-error';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CUserFacade } from '../../core/services/user-facade';
import { CAdminOverview } from './admin-overview';

describe('CAdminOverview', () => {
  async function FSetup(VList = vi.fn(() => of({ items: [], page: 1, pageSize: 1, total: 42 }))) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: CUserFacade, useValue: { MList: VList } },
        { provide: CAuthFacade, useValue: { VCurrentUser: signal({ name: 'Ana  Costa' }) } },
      ],
    });
    const VFixture = TestBed.createComponent(CAdminOverview);
    await VFixture.whenStable();
    return { VFixture, VElement: VFixture.nativeElement as HTMLElement, VList };
  }

  it('greets the admin and shows how many users there are', async () => {
    const { VElement, VList } = await FSetup();
    expect(VElement.querySelector('h1')?.textContent?.trim()).toBe('Welcome, Ana');
    expect(VList).toHaveBeenCalledWith({ pageSize: 1 });
    expect(VElement.querySelector('[data-testid="users-total"]')?.textContent).toContain('42');
  });

  it('links to every area', async () => {
    const { VElement } = await FSetup();
    const VLinks = Array.from(VElement.querySelectorAll('a')).map((VLink) =>
      VLink.getAttribute('href'),
    );
    expect(VLinks).toEqual(['/admin/users', '/organizer/events', '/organizer/venues', '/']);
  });

  it('shows when the count fails and tries again', async () => {
    const VError: IAppError = {
      status: 0,
      code: null,
      message: 'Something went wrong. Please try again.',
    };
    const VList = vi
      .fn()
      .mockReturnValueOnce(throwError(() => VError))
      .mockReturnValue(of({ items: [], page: 1, pageSize: 1, total: 1 }));
    const { VFixture, VElement } = await FSetup(VList);
    expect(VElement.querySelector('[role="alert"]')?.textContent).toContain(VError.message);
    (VElement.querySelector('[role="alert"] button') as HTMLButtonElement).click();
    await VFixture.whenStable();
    expect(VElement.querySelector('[data-testid="users-total"]')?.textContent).toContain('1');
    expect(VElement.querySelector('[data-testid="users-total"]')?.textContent).toContain('account');
  });
});
