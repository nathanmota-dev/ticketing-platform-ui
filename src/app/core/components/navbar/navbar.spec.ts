import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CNavbar, TNavbarVariant } from './navbar';

describe('CNavbar', () => {
  async function FSetup(VVariant?: TNavbarVariant, VAuthenticated = false) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const VFixture = TestBed.createComponent(CNavbar);
    if (VVariant) VFixture.componentRef.setInput('variant', VVariant);
    VFixture.componentRef.setInput('authenticated', VAuthenticated);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    return { VFixture, VElement };
  }

  it('renders the links, the logo and the actions', async () => {
    const { VElement } = await FSetup();
    const VLinks = Array.from(VElement.querySelectorAll('nav a')).map((VLink) =>
      VLink.textContent?.trim(),
    );
    expect(VLinks).toEqual(['Events', 'My Bookings', 'Create Event']);
    expect(VElement.querySelector('img')?.getAttribute('alt')).toBe('Ticketer');
    expect(VElement.querySelector('button[aria-label="Cart"]')).not.toBeNull();
    expect(VElement.textContent).toContain('Login/Register');
  });

  it('emits cart and login when their buttons are clicked', async () => {
    const { VFixture, VElement } = await FSetup();
    let VCartCount = 0;
    let VLoginCount = 0;
    VFixture.componentInstance.VCart.subscribe(() => VCartCount++);
    VFixture.componentInstance.VLogin.subscribe(() => VLoginCount++);
    (VElement.querySelector('button[aria-label="Cart"]') as HTMLButtonElement).click();
    (VElement.querySelector('button[app-button]') as HTMLButtonElement).click();
    expect(VCartCount).toBe(1);
    expect(VLoginCount).toBe(1);
  });

  it('shows the organizer links and the account button for the organizer variant', async () => {
    const { VFixture, VElement } = await FSetup('organizer');
    const VLinks = Array.from(VElement.querySelectorAll('nav a')).map((VLink) => [
      VLink.textContent?.trim(),
      VLink.getAttribute('href'),
    ]);
    expect(VLinks).toEqual([
      ['My Events', '/organizer/events'],
      ['Venues', '/organizer/venues'],
    ]);
    expect(VElement.querySelector('button[aria-label="Cart"]')).toBeNull();

    let VAccountCount = 0;
    VFixture.componentInstance.VAccount.subscribe(() => VAccountCount++);
    (VElement.querySelector('button[app-button]') as HTMLButtonElement).click();
    expect(VElement.textContent).toContain('My Account');
    expect(VAccountCount).toBe(1);
  });

  it('shows My Account in place of Login/Register for a logged-in user on the consumer variant', async () => {
    const { VFixture, VElement } = await FSetup('consumer', true);
    expect(VElement.textContent).not.toContain('Login/Register');
    expect(VElement.querySelector('button[aria-label="Cart"]')).not.toBeNull();

    let VAccountCount = 0;
    let VLoginCount = 0;
    VFixture.componentInstance.VAccount.subscribe(() => VAccountCount++);
    VFixture.componentInstance.VLogin.subscribe(() => VLoginCount++);
    const VAccountButton = VElement.querySelector('button[app-button]') as HTMLButtonElement;
    expect(VAccountButton.textContent?.trim()).toBe('My Account');
    VAccountButton.click();
    expect(VAccountCount).toBe(1);
    expect(VLoginCount).toBe(0);
  });

  it('shows only the account button for the admin variant', async () => {
    const { VFixture, VElement } = await FSetup('admin', true);
    expect(VElement.querySelectorAll('nav a').length).toBe(0);
    expect(VElement.querySelector('button[aria-label="Cart"]')).toBeNull();

    let VAccountCount = 0;
    VFixture.componentInstance.VAccount.subscribe(() => VAccountCount++);
    const VAccountButton = VElement.querySelector('button[app-button]') as HTMLButtonElement;
    expect(VAccountButton.textContent?.trim()).toBe('My Account');
    VAccountButton.click();
    expect(VAccountCount).toBe(1);
  });
});
