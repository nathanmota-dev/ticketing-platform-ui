import { TestBed } from '@angular/core/testing';
import { CListSkeleton, TListSkeletonMedia } from './list-skeleton';

describe('CListSkeleton', () => {
  async function FSetup(
    VInputs: { label?: string; rows?: number; media?: TListSkeletonMedia } = {},
  ) {
    const VFixture = TestBed.createComponent(CListSkeleton);
    if (VInputs.label !== undefined) {
      VFixture.componentRef.setInput('label', VInputs.label);
    }
    if (VInputs.rows !== undefined) {
      VFixture.componentRef.setInput('rows', VInputs.rows);
    }
    if (VInputs.media !== undefined) {
      VFixture.componentRef.setInput('media', VInputs.media);
    }
    await VFixture.whenStable();
    return VFixture.nativeElement as HTMLElement;
  }

  it('renders four rows with no media by default', async () => {
    const VElement = await FSetup();
    const VWrapper = VElement.querySelector('[data-testid="list-skeleton"]');
    expect(VWrapper?.getAttribute('aria-busy')).toBe('true');
    expect(VElement.querySelectorAll('[data-testid="list-skeleton-row"]')).toHaveLength(4);
    expect(VElement.querySelector('[data-testid="list-skeleton-thumbnail"]')).toBeNull();
    expect(VElement.querySelector('[data-testid="list-skeleton-avatar"]')).toBeNull();
  });

  it('renders thumbnail placeholders when media is thumbnail', async () => {
    const VElement = await FSetup({ label: 'Loading your events…', rows: 3, media: 'thumbnail' });
    expect(VElement.querySelector('.sr-only')?.textContent?.trim()).toBe('Loading your events…');
    expect(VElement.querySelectorAll('[data-testid="list-skeleton-thumbnail"]')).toHaveLength(3);
  });

  it('renders circular avatar placeholders when media is avatar', async () => {
    const VElement = await FSetup({ label: 'Loading users…', rows: 5, media: 'avatar' });
    expect(VElement.querySelectorAll('[data-testid="list-skeleton-avatar"]')).toHaveLength(5);
  });
});
