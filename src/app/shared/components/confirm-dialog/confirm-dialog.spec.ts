import { TestBed } from '@angular/core/testing';
import { CConfirmDialog } from './confirm-dialog';

describe('CConfirmDialog', () => {
  async function FSetup(VInputs: Record<string, unknown> = {}) {
    const VFixture = TestBed.createComponent(CConfirmDialog);
    VFixture.componentRef.setInput('title', 'Delete Maria Silva?');
    VFixture.componentRef.setInput('message', 'They lose access right away.');
    VFixture.componentRef.setInput('confirmLabel', 'Delete');
    for (const [VName, VValue] of Object.entries(VInputs)) {
      VFixture.componentRef.setInput(VName, VValue);
    }
    await VFixture.whenStable();
    const VElement = VFixture.nativeElement as HTMLElement;
    const VEvents: string[] = [];
    VFixture.componentInstance.VConfirm.subscribe(() => VEvents.push('confirm'));
    VFixture.componentInstance.VCancel.subscribe(() => VEvents.push('cancel'));
    const FButton = (VLabel: string) =>
      Array.from(VElement.querySelectorAll('button')).find(
        (VButton) => VButton.textContent?.trim() === VLabel,
      ) as HTMLButtonElement;
    return { VFixture, VElement, VEvents, FButton };
  }

  it('renders nothing while closed', async () => {
    const { VElement } = await FSetup();
    expect(VElement.querySelector('[role="alertdialog"]')).toBeNull();
  });

  it('shows the title and message, and focuses Cancel when it opens', async () => {
    const { VElement, FButton } = await FSetup({ open: true });
    const VDialog = VElement.querySelector('[role="alertdialog"]');
    expect(VDialog?.getAttribute('aria-modal')).toBe('true');
    expect(document.getElementById(VDialog!.getAttribute('aria-labelledby')!)?.textContent).toBe(
      'Delete Maria Silva?',
    );
    expect(VElement.textContent).toContain('They lose access right away.');
    expect(document.activeElement).toBe(FButton('Cancel'));
  });

  it('emits confirm and cancel from its buttons, Esc and a click outside', async () => {
    const { VElement, VEvents, FButton } = await FSetup({ open: true });
    FButton('Delete').click();
    FButton('Cancel').click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    (VElement.querySelector('[data-testid="confirm-dialog-backdrop"]') as HTMLElement).click();
    (VElement.querySelector('[role="alertdialog"]') as HTMLElement).click();
    expect(VEvents).toEqual(['confirm', 'cancel', 'cancel', 'cancel']);
  });

  it('ignores every action while loading, and shows the error', async () => {
    const { VElement, VEvents, FButton } = await FSetup({
      open: true,
      loading: true,
      error: 'The platform needs at least one admin.',
    });
    expect(FButton('Cancel').disabled).toBe(true);
    expect(FButton('Delete').disabled).toBe(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    (VElement.querySelector('[data-testid="confirm-dialog-backdrop"]') as HTMLElement).click();
    expect(VEvents).toEqual([]);
    expect(VElement.querySelector('[role="alert"]')?.textContent?.trim()).toBe(
      'The platform needs at least one admin.',
    );
  });

  it("doesn't emit cancel on Esc while closed", async () => {
    const { VEvents } = await FSetup();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(VEvents).toEqual([]);
  });

  it('names the button that closes it with cancelLabel', async () => {
    const { FButton, VEvents } = await FSetup({ open: true, cancelLabel: 'Keep Event' });
    expect(FButton('Cancel')).toBeUndefined();
    FButton('Keep Event').click();
    expect(VEvents).toEqual(['cancel']);
  });
});
