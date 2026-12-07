import { TestBed } from '@angular/core/testing';
import { CBadge, TBadgeVariant } from './badge';

describe('CBadge', () => {
  async function FSetup(VVariant?: TBadgeVariant) {
    const VFixture = TestBed.createComponent(CBadge);
    VFixture.componentRef.setInput('label', 'Concert');
    if (VVariant) VFixture.componentRef.setInput('variant', VVariant);
    await VFixture.whenStable();
    return VFixture.nativeElement as HTMLElement;
  }

  it('renders the label with the primary style by default', async () => {
    const VBadge = await FSetup();
    expect(VBadge.textContent?.trim()).toBe('Concert');
    expect(VBadge.classList).toContain('bg-primary-100');
  });

  it.each([
    ['glass', 'bg-white/15'],
    ['success', 'bg-success-100'],
    ['warning', 'bg-warning-100'],
    ['danger', 'bg-danger-100'],
    ['outline', 'border-line'],
  ] as const)('uses the %s style', async (VVariant, VClass) => {
    const VBadge = await FSetup(VVariant);
    expect(VBadge.classList).toContain(VClass);
    expect(VBadge.classList).not.toContain('bg-primary-100');
  });
});
