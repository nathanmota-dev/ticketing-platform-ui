import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { CBackLink } from './back-link';

describe('CBackLink', () => {
  async function FSetup(VLink: string | ((VRouter: Router) => unknown), VAriaLabel?: string) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    if (typeof VLink === 'function') VLink = VLink(TestBed.inject(Router)) as string;
    const VFixture = TestBed.createComponent(CBackLink);
    VFixture.componentRef.setInput('link', VLink);
    if (VAriaLabel) VFixture.componentRef.setInput('ariaLabel', VAriaLabel);
    await VFixture.whenStable();
    return (VFixture.nativeElement as HTMLElement).querySelector('a') as HTMLAnchorElement;
  }

  it('shows Back with an arrow and links to the page', async () => {
    const VLink = await FSetup('/admin/users', 'Back to Users');
    expect(VLink.textContent?.trim()).toBe('Back');
    expect(VLink.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(VLink.getAttribute('href')).toBe('/admin/users');
    expect(VLink.getAttribute('aria-label')).toBe('Back to Users');
  });

  it('keeps the query of a URL tree, and has no aria-label when none is given', async () => {
    const VLink = await FSetup((VRouter) => VRouter.parseUrl('/admin/users?search=maria&page=2'));
    expect(VLink.getAttribute('href')).toBe('/admin/users?search=maria&page=2');
    expect(VLink.hasAttribute('aria-label')).toBe(false);
  });
});
