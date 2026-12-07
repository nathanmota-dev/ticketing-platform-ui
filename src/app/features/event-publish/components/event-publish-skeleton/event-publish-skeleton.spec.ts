import { TestBed } from '@angular/core/testing';
import { CEventPublishSkeleton } from './event-publish-skeleton';

describe('CEventPublishSkeleton', () => {
  it('renders an accessible skeleton for the event publish page', async () => {
    const VFixture = TestBed.createComponent(CEventPublishSkeleton);
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;

    expect(VElement.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(VElement.querySelector('.sr-only')?.textContent?.trim()).toBe('Loading the event…');
    expect(VElement.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(0);
  });
});
