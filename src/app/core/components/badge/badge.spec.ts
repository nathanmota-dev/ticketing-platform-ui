import { TestBed } from '@angular/core/testing';
import { CBadge } from './badge';

describe('CBadge', () => {
  async function FSetup(VVariant?: 'primary' | 'glass') {
    const VFixture = TestBed.createComponent(CBadge);
    VFixture.componentRef.setInput('label', 'Concert');
    if (VVariant) VFixture.componentRef.setInput('variant', VVariant);
    await VFixture.whenStable();
    return VFixture.nativeElement.querySelector('span') as HTMLSpanElement;
  }

  it('renders the label with the primary style by default', async () => {
    const VBadge = await FSetup();
    expect(VBadge.textContent?.trim()).toBe('Concert');
    expect(VBadge.classList).toContain('bg-primary-100');
  });

  it('uses the translucent style for the glass variant', async () => {
    const VBadge = await FSetup('glass');
    expect(VBadge.classList).toContain('bg-white/15');
    expect(VBadge.classList).not.toContain('bg-primary-100');
  });
});
