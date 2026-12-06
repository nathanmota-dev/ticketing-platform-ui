import { TestBed } from '@angular/core/testing';
import { IUser } from '../../../../core/interfaces/user/user';
import { CUserRow } from './user-row';

const VUser: IUser = {
  id: 'u1',
  name: 'maria Silva',
  email: 'maria@example.com',
  roles: ['customer', 'admin'],
  createdAt: '2026-03-15T12:00:00Z',
  updatedAt: '2026-03-15T12:00:00Z',
};

describe('CUserRow', () => {
  async function FSetup(VIsSelf = false) {
    const VFixture = TestBed.createComponent(CUserRow);
    VFixture.componentRef.setInput('user', VUser);
    VFixture.componentRef.setInput('self', VIsSelf);
    await VFixture.whenStable();
    return { VFixture, VElement: VFixture.nativeElement as HTMLElement };
  }

  it('shows the name, email, initial, roles in order and join date', async () => {
    const { VElement } = await FSetup();
    expect(VElement.querySelector('h3')?.textContent?.trim()).toBe('maria Silva');
    expect(VElement.textContent).toContain('maria@example.com');
    expect(VElement.querySelector('[aria-hidden="true"]')?.textContent?.trim()).toBe('M');
    const VRoles = Array.from(VElement.querySelectorAll('ul app-badge')).map((VBadge) =>
      VBadge.textContent?.trim(),
    );
    expect(VRoles).toEqual(['Admin', 'Customer']);
    expect(VElement.querySelector('time')?.textContent).toBe('Mar 15, 2026');
  });

  it('emits edit and delete', async () => {
    const { VFixture, VElement } = await FSetup();
    const VEvents: string[] = [];
    VFixture.componentInstance.VEdit.subscribe(() => VEvents.push('edit'));
    VFixture.componentInstance.VDelete.subscribe(() => VEvents.push('delete'));
    (
      VElement.querySelector(
        '[aria-label="Edit maria Silva, maria@example.com"]',
      ) as HTMLButtonElement
    ).click();
    (
      VElement.querySelector(
        '[aria-label="Delete maria Silva, maria@example.com"]',
      ) as HTMLButtonElement
    ).click();
    expect(VEvents).toEqual(['edit', 'delete']);
  });

  it('marks the logged-in admin as You and has no delete for them', async () => {
    const { VElement } = await FSetup(true);
    expect(VElement.querySelector('h3 app-badge')?.textContent?.trim()).toBe('You');
    expect(
      VElement.querySelector('[aria-label="Delete maria Silva, maria@example.com"]'),
    ).toBeNull();
    expect(
      VElement.querySelector('[aria-label="Edit maria Silva, maria@example.com"]'),
    ).not.toBeNull();
  });
});
