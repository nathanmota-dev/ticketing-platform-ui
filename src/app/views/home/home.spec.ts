import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { TRole } from '../../core/interfaces/user/role';
import { CAuthFacade } from '../../core/services/auth-facade';
import { CHome } from './home';

describe('CHome', () => {
  async function FSetup(VRoles: TRole[]) {
    const VLogout = vi.fn(() => of(undefined));
    TestBed.configureTestingModule({
      providers: [{ provide: CAuthFacade, useValue: { VRoles: signal(VRoles), MLogout: VLogout } }],
    });
    const VFixture = TestBed.createComponent(CHome);
    await VFixture.whenStable();
    return { VElement: VFixture.nativeElement as HTMLElement, VLogout };
  }

  it.each<[TRole[], string]>([
    [['customer'], 'consumer'],
    [['admin'], 'admin'],
    [['organizer'], 'organizer'],
    [['customer', 'organizer'], 'consumer, organizer'],
  ])('says the user is logged in as %j', async (VRoles, VText) => {
    const { VElement } = await FSetup(VRoles);
    expect(VElement.querySelector('p')?.textContent?.trim()).toBe(`Você está logado como ${VText}`);
  });

  it('logs out', async () => {
    const { VElement, VLogout } = await FSetup(['customer']);
    (VElement.querySelector('button') as HTMLButtonElement).click();
    expect(VLogout).toHaveBeenCalled();
  });
});
