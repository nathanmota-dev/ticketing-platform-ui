import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { TRole } from '../../core/interfaces/user/role';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CNotFound } from './not-found';

describe('CNotFound', () => {
  async function FSetup(VAuthenticated = false, VRoles: TRole[] = []) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', component: CNotFound }]),
        {
          provide: CAuthFacade,
          useValue: {
            VIsAuthenticated: signal(VAuthenticated),
            VRoles: signal<TRole[]>(VRoles),
          },
        },
      ],
    });
    const VRouter = TestBed.inject(Router);
    await VRouter.navigateByUrl('/missing/page');
    const VNavigate = vi.spyOn(VRouter, 'navigateByUrl').mockResolvedValue(true);
    const VFixture = TestBed.createComponent(CNotFound);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    return { VElement, VNavigate };
  }

  it('shows a large 404 code, the heading, and a single Back to Events button for a visitor', async () => {
    const { VElement, VNavigate } = await FSetup(false, []);
    expect(VElement.querySelector('app-particle-code canvas')).not.toBeNull();
    expect(VElement.querySelector('app-particle-code')?.className).toContain('pointer-events-none');
    expect(VElement.querySelector('[data-testid="not-found-code"]')?.textContent?.trim()).toBe(
      '404',
    );
    expect(VElement.querySelector('h1')?.textContent?.trim()).toBe('Page not found');
    expect(VElement.textContent).not.toContain('/missing/page');
    expect(VElement.querySelector('a')).toBeNull();

    const VPrimary = VElement.querySelector('button') as HTMLButtonElement;
    expect(VPrimary.textContent?.trim()).toBe('Back to Events');
    VPrimary.click();
    expect(VNavigate).toHaveBeenCalledWith('/');
  });

  it('shows only Back to Events for a logged-in customer without a My Bookings button', async () => {
    const { VElement } = await FSetup(true, ['customer']);
    expect(VElement.querySelector('button')?.textContent?.trim()).toBe('Back to Events');
    expect(VElement.querySelector('a')).toBeNull();
    expect(VElement.textContent).not.toContain('My Bookings');
  });

  it('takes an organizer back to My Events with a secondary link to Browse Events', async () => {
    const { VElement, VNavigate } = await FSetup(true, ['organizer']);
    const VPrimary = VElement.querySelector('button') as HTMLButtonElement;
    expect(VPrimary.textContent?.trim()).toBe('Go to My Events');
    VPrimary.click();
    expect(VNavigate).toHaveBeenCalledWith('/organizer/events');

    const VSecondary = VElement.querySelector('a') as HTMLAnchorElement;
    expect(VSecondary.textContent?.trim()).toBe('Browse Events');
    expect(VSecondary.getAttribute('href')).toBe('/');
  });

  it('takes an admin back to Admin with a secondary link to Browse Events', async () => {
    const { VElement, VNavigate } = await FSetup(true, ['admin']);
    const VPrimary = VElement.querySelector('button') as HTMLButtonElement;
    expect(VPrimary.textContent?.trim()).toBe('Go to Admin');
    VPrimary.click();
    expect(VNavigate).toHaveBeenCalledWith('/admin');

    const VSecondary = VElement.querySelector('a') as HTMLAnchorElement;
    expect(VSecondary.textContent?.trim()).toBe('Browse Events');
  });
});
