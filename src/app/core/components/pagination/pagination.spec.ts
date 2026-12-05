import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CPagination, FGetPaginationItems } from './pagination';

@Component({
  imports: [CPagination],
  template: `<app-pagination [(page)]="VPage" [pageSize]="12" [total]="VTotal()" />`,
})
class CPaginationHost {
  readonly VPage = signal(1);
  readonly VTotal = signal(48);
}

describe('FGetPaginationItems', () => {
  it('lists every page when there are few pages', () => {
    const VPages = FGetPaginationItems(2, 4).map((VItem) =>
      VItem.kind === 'page' ? VItem.page : '…',
    );
    expect(VPages).toEqual([1, 2, 3, 4]);
  });

  it('collapses distant pages into gaps when there are many pages', () => {
    const VPages = FGetPaginationItems(10, 20).map((VItem) =>
      VItem.kind === 'page' ? VItem.page : '…',
    );
    expect(VPages).toEqual([1, '…', 9, 10, 11, '…', 20]);
  });
});

describe('CPagination', () => {
  async function FSetup() {
    const VFixture = TestBed.createComponent(CPaginationHost);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const FButton = (VLabel: string) =>
      VElement.querySelector(`button[aria-label="${VLabel}"]`) as HTMLButtonElement;
    return { VFixture, VElement, FButton };
  }

  it('renders the pages, the current page and the range info', async () => {
    const { VElement, FButton } = await FSetup();
    expect(VElement.querySelectorAll('button[aria-label^="Page "]').length).toBe(4);
    expect(FButton('Page 1').getAttribute('aria-current')).toBe('page');
    expect(FButton('Previous page').disabled).toBe(true);
    expect(VElement.textContent).toContain('Showing 1–12 of 48');
  });

  it('updates the bound page when a page is clicked', async () => {
    const { VFixture, VElement, FButton } = await FSetup();
    FButton('Page 3').click();
    await VFixture.whenStable();
    expect(VFixture.componentInstance.VPage()).toBe(3);
    expect(VElement.textContent).toContain('Showing 25–36 of 48');
  });

  it('disables next on the last page', async () => {
    const { VFixture, FButton } = await FSetup();
    FButton('Next page').click();
    FButton('Page 4').click();
    await VFixture.whenStable();
    expect(FButton('Next page').disabled).toBe(true);
  });
});
