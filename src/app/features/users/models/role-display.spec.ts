import { FRoleDisplaysOf } from './role-display';

describe('FRoleDisplaysOf', () => {
  it('lists the roles from the most powerful one', () => {
    expect(FRoleDisplaysOf(['customer', 'admin']).map((VDisplay) => VDisplay.label)).toEqual([
      'Admin',
      'Customer',
    ]);
  });

  it('lists nothing for no roles', () => {
    expect(FRoleDisplaysOf([])).toEqual([]);
  });
});
