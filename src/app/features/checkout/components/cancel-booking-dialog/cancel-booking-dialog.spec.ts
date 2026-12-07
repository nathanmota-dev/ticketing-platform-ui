import { TestBed } from '@angular/core/testing';
import { CCancelBookingDialog } from './cancel-booking-dialog';

describe('CCancelBookingDialog', () => {
  it('opens the confirmation dialog, lets the user dismiss it, and emits confirmCancel on confirm', async () => {
    const VFixture = TestBed.createComponent(CCancelBookingDialog);
    const VConfirmSpy = vi.fn();
    VFixture.componentInstance.VConfirmCancel.subscribe(VConfirmSpy);
    await VFixture.whenStable();

    const VTrigger = VFixture.nativeElement.querySelector(
      '[data-testid="cancel-reservation-button"]',
    ) as HTMLButtonElement;
    VTrigger.click();
    await VFixture.whenStable();

    const VKeepBtn = document.querySelector(
      '[data-testid="cancel-dialog-keep-button"]',
    ) as HTMLButtonElement;
    expect(VKeepBtn).not.toBeNull();
    VKeepBtn.click();
    await VFixture.whenStable();
    expect(VConfirmSpy).not.toHaveBeenCalled();

    VTrigger.click();
    await VFixture.whenStable();

    const VConfirmBtn = document.querySelector(
      '[data-testid="cancel-dialog-confirm-button"]',
    ) as HTMLButtonElement;
    VConfirmBtn.click();
    await VFixture.whenStable();

    expect(VConfirmSpy).toHaveBeenCalledOnce();
  });

  it('closes the dialog automatically when cancelling transitions from true to false', async () => {
    const VFixture = TestBed.createComponent(CCancelBookingDialog);
    await VFixture.whenStable();

    (
      VFixture.nativeElement.querySelector(
        '[data-testid="cancel-reservation-button"]',
      ) as HTMLButtonElement
    ).click();
    await VFixture.whenStable();

    (
      document.querySelector('[data-testid="cancel-dialog-confirm-button"]') as HTMLButtonElement
    ).click();
    VFixture.componentRef.setInput('cancelling', true);
    await VFixture.whenStable();

    const VConfirmBtn = document.querySelector(
      '[data-testid="cancel-dialog-confirm-button"]',
    ) as HTMLButtonElement;
    expect(VConfirmBtn.disabled).toBe(true);
    expect(VConfirmBtn.textContent?.trim()).toBe('Cancelling…');

    VFixture.componentRef.setInput('cancelling', false);
    await VFixture.whenStable();

    expect(document.querySelector('[data-testid="cancel-booking-dialog"]')).toBeNull();
  });
});
