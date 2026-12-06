import { TestBed } from '@angular/core/testing';
import { CListingPreview } from './listing-preview';

describe('CListingPreview', () => {
  it('shows placeholders until the form is filled', async () => {
    const VFixture = TestBed.createComponent(CListingPreview);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    expect(VElement.querySelector('h2')?.textContent?.trim()).toBe('Event name');
    expect(VElement.textContent).toContain('Date to be set');
    expect(VElement.textContent).toContain('Venue to be chosen');
    expect(VElement.querySelector('[data-testid="preview-placeholder"]')).not.toBeNull();
  });

  it('shows the event as typed with its status', async () => {
    const VFixture = TestBed.createComponent(CListingPreview);
    VFixture.componentRef.setInput('name', 'Rock in Rio Warm-up');
    VFixture.componentRef.setInput('venue', 'Jeunesse Arena · Rio de Janeiro');
    VFixture.componentRef.setInput('startsAt', '2027-07-05T21:00:00Z');
    VFixture.componentRef.setInput('statusLabel', 'Published');
    VFixture.componentRef.setInput('statusVariant', 'success');
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    expect(VElement.querySelector('h2')?.textContent?.trim()).toBe('Rock in Rio Warm-up');
    expect(VElement.textContent).toContain('Jeunesse Arena · Rio de Janeiro');
    expect(VElement.querySelector('time')?.getAttribute('datetime')).toBe('2027-07-05T21:00:00Z');
    expect(VElement.querySelector('app-badge')?.textContent?.trim()).toBe('Published');
  });
});
