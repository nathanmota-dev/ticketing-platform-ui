import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { CSidebar, ISidebarSection } from './sidebar';

@Component({ template: '' })
class CEmptyPage {}

const VSections: ISidebarSection[] = [
  {
    label: 'Admin',
    items: [
      { label: 'Overview', path: '/admin', exact: true },
      { label: 'Users', path: '/admin/users' },
    ],
  },
  { items: [{ label: 'Store', path: '/', exact: true }] },
];

describe('CSidebar', () => {
  async function FSetup() {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: CEmptyPage }])],
    });
    const VFixture = TestBed.createComponent(CSidebar);
    VFixture.componentRef.setInput('sections', VSections);
    VFixture.componentRef.setInput('ariaLabel', 'Admin');
    await VFixture.whenStable();
    return { VFixture, VElement: VFixture.nativeElement as HTMLElement };
  }

  it('renders the headings and links of each section', async () => {
    const { VElement } = await FSetup();
    expect(VElement.querySelector('nav')?.getAttribute('aria-label')).toBe('Admin');
    expect(VElement.querySelector('p')?.textContent?.trim()).toBe('Admin');
    const VLinks = Array.from(VElement.querySelectorAll('a')).map((VLink) => [
      VLink.textContent?.trim(),
      VLink.getAttribute('href'),
    ]);
    expect(VLinks).toEqual([
      ['Overview', '/admin'],
      ['Users', '/admin/users'],
      ['Store', '/'],
    ]);
  });

  it('marks the link of the current page, and an exact link only on its own path', async () => {
    const { VFixture, VElement } = await FSetup();
    const FCurrent = () =>
      Array.from(VElement.querySelectorAll('a[aria-current="page"]')).map((VLink) =>
        VLink.textContent?.trim(),
      );

    await TestBed.inject(Router).navigateByUrl('/admin/users/new');
    await VFixture.whenStable();
    expect(FCurrent()).toEqual(['Users']);

    await TestBed.inject(Router).navigateByUrl('/admin');
    await VFixture.whenStable();
    expect(FCurrent()).toEqual(['Overview']);
  });
});
