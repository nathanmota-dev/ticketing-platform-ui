import { TestBed } from '@angular/core/testing';
import { CPaymentDetailsCard } from './payment-details-card';

describe('CPaymentDetailsCard', () => {
  it('switches visually between Credit Card and Pix', async () => {
    const VFixture = TestBed.createComponent(CPaymentDetailsCard);
    VFixture.componentRef.setInput('totalAmount', 560);
    await VFixture.whenStable();

    const VElement = VFixture.nativeElement as HTMLElement;
    expect(VElement.querySelector('[data-testid="card-fields"]')).not.toBeNull();
    expect(VElement.querySelector('[data-testid="pix-preview"]')).toBeNull();

    (VElement.querySelector('[data-testid="method-pix"]') as HTMLButtonElement).click();
    await VFixture.whenStable();

    expect(VElement.querySelector('[data-testid="card-fields"]')).toBeNull();
    expect(VElement.querySelector('[data-testid="pix-preview"]')).not.toBeNull();
  });

  it('requires privacy policy agreement before emitting payAttempt', async () => {
    const VFixture = TestBed.createComponent(CPaymentDetailsCard);
    const VPaySpy = vi.fn();
    VFixture.componentInstance.VPayAttempt.subscribe(VPaySpy);
    VFixture.componentRef.setInput('totalAmount', 560);
    await VFixture.whenStable();

    const VElement = VFixture.nativeElement as HTMLElement;
    const VPayBtn = VElement.querySelector('[data-testid="pay-button"]') as HTMLButtonElement;
    expect(VPayBtn.disabled).toBe(true);

    const VCheckbox = VElement.querySelector('[data-testid="privacy-checkbox"]') as HTMLInputElement;
    VCheckbox.checked = true;
    VCheckbox.dispatchEvent(new Event('change'));
    await VFixture.whenStable();

    expect(VPayBtn.disabled).toBe(false);
    VPayBtn.click();
    expect(VPaySpy).toHaveBeenCalledOnce();
  });
});
