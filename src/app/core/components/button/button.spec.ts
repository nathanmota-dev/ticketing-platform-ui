import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CButton, TButtonRounded, TButtonSize, TButtonVariant } from './button';

@Component({
  imports: [CButton],
  templateUrl: './button.spec.html',
})
class CButtonHost {
  readonly VVariant = signal<TButtonVariant>('primary');
  readonly VSize = signal<TButtonSize>('md');
  readonly VRounded = signal<TButtonRounded>('lg');
  readonly VLoading = signal(false);
  readonly VDisabled = signal(false);
}

describe('CButton', () => {
  async function FSetup() {
    const VFixture = TestBed.createComponent(CButtonHost);
    await VFixture.whenStable();
    const VButton = VFixture.nativeElement.querySelector('button') as HTMLButtonElement;
    return { VFixture, VButton };
  }

  it('renders the projected label with primary and md defaults', async () => {
    const { VButton } = await FSetup();
    expect(VButton.textContent?.trim()).toBe('Get Tickets');
    expect(VButton.classList).toContain('bg-primary');
    expect(VButton.classList).toContain('h-10');
    expect(VButton.classList).toContain('rounded-2xl');
    expect(VButton.disabled).toBe(false);
  });

  it('applies the classes of the chosen variant and size', async () => {
    const { VFixture, VButton } = await FSetup();
    VFixture.componentInstance.VVariant.set('outline');
    VFixture.componentInstance.VSize.set('sm');
    await VFixture.whenStable();
    expect(VButton.classList).toContain('border-primary');
    expect(VButton.classList).not.toContain('bg-primary');
    expect(VButton.classList).toContain('h-9');
  });

  it('applies the danger variant for an action that cannot be undone', async () => {
    const { VFixture, VButton } = await FSetup();
    VFixture.componentInstance.VVariant.set('danger');
    await VFixture.whenStable();
    expect(VButton.classList).toContain('bg-danger');
    expect(VButton.classList).not.toContain('bg-primary');
  });

  it('applies the chosen corner radius', async () => {
    const { VFixture, VButton } = await FSetup();
    VFixture.componentInstance.VRounded.set('full');
    await VFixture.whenStable();
    expect(VButton.classList).toContain('rounded-full');
    expect(VButton.classList).not.toContain('rounded-2xl');
  });

  it('disables the native button when disabled', async () => {
    const { VFixture, VButton } = await FSetup();
    VFixture.componentInstance.VDisabled.set(true);
    await VFixture.whenStable();
    expect(VButton.disabled).toBe(true);
  });

  it('shows a spinner, sets aria-busy and blocks clicks while loading', async () => {
    const { VFixture, VButton } = await FSetup();
    VFixture.componentInstance.VLoading.set(true);
    await VFixture.whenStable();
    expect(VButton.querySelector('[data-testid="button-spinner"]')).not.toBeNull();
    expect(VButton.getAttribute('aria-busy')).toBe('true');
    expect(VButton.disabled).toBe(true);
  });
});
