import { TestBed } from '@angular/core/testing';
import { TRole } from '../../../../core/interfaces/user/role';
import { CRolePicker } from './role-picker';

describe('CRolePicker', () => {
  async function FSetup(VRoles: TRole[], VDisabled = false, VError = '') {
    const VFixture = TestBed.createComponent(CRolePicker);
    VFixture.componentRef.setInput('roles', VRoles);
    VFixture.componentRef.setInput('disabled', VDisabled);
    VFixture.componentRef.setInput('error', VError);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const FBox = (VRole: TRole) => VElement.querySelector(`#role-${VRole}`) as HTMLInputElement;
    return { VFixture, VElement, FBox };
  }

  it('checks the roles the user has', async () => {
    const { FBox, VElement } = await FSetup(['organizer']);
    expect(FBox('admin').checked).toBe(false);
    expect(FBox('organizer').checked).toBe(true);
    expect(VElement.textContent).toContain('Creates events and venues, and sells tickets.');
  });

  it('adds and removes roles, in the order they are listed', async () => {
    const { VFixture, FBox } = await FSetup(['customer']);
    FBox('admin').click();
    expect(VFixture.componentInstance.VRoles()).toEqual(['admin', 'customer']);
    FBox('customer').click();
    expect(VFixture.componentInstance.VRoles()).toEqual(['admin']);
  });

  it('locks the roles when disabled and shows the error', async () => {
    const { VElement, FBox } = await FSetup([], true, 'Choose at least one role.');
    expect(FBox('admin').matches(':disabled')).toBe(true);
    expect(VElement.querySelector('#role-picker-error')?.textContent).toBe(
      'Choose at least one role.',
    );
  });
});
