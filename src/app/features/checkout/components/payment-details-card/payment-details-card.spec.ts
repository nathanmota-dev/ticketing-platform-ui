import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Stripe } from '@stripe/stripe-js';
import { ICheckoutResponse } from '../../../../core/interfaces/booking/checkout-response';
import { IUser } from '../../../../core/interfaces/user/user';
import { CAuthFacade } from '../../../../core/services/auth-facade';
import { CStripeLoaderService } from '../../services/stripe-loader-service';
import { CPaymentDetailsCard } from './payment-details-card';

const VSampleCheckout: ICheckoutResponse = {
  paymentId: 'pay-1',
  clientSecret: 'pi_123_secret_456',
  publishableKey: 'pk_test_123',
  amount: 560,
  currency: 'brl',
  expiresAt: new Date(Date.now() + 8 * 60_000).toISOString(),
};

const VSampleUser: IUser = {
  id: 'u-1',
  name: 'Marina Costa',
  email: 'marina.costa@email.com',
  roles: ['customer'],
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
};

describe('CPaymentDetailsCard', () => {
  function FCreateMockStripe(
    VOptions: {
      confirmResult?: unknown;
      intentStatus?: string;
      destroyThrows?: boolean;
    } = {},
  ) {
    const VListeners = new Map<string, (VEvent?: unknown) => void>();
    const VDestroy = vi.fn(() => {
      if (VOptions.destroyThrows) {
        throw new Error('This Element has already been destroyed.');
      }
    });
    const VMount = vi.fn();
    const VPaymentElement = {
      on: vi.fn((VEvent: string, VHandler: (VPayload?: unknown) => void) => {
        VListeners.set(VEvent, VHandler);
      }),
      mount: VMount,
      destroy: VDestroy,
    };
    const VCreateElement = vi.fn().mockReturnValue(VPaymentElement);
    const VElements = {
      create: VCreateElement,
    };
    const VConfirmPayment = vi
      .fn()
      .mockResolvedValue(VOptions.confirmResult ?? { paymentIntent: { status: 'succeeded' } });
    const VRetrievePaymentIntent = vi.fn().mockResolvedValue({
      paymentIntent: { status: VOptions.intentStatus ?? 'requires_payment_method' },
    });
    const VStripe = {
      elements: vi.fn().mockReturnValue(VElements),
      confirmPayment: VConfirmPayment,
      retrievePaymentIntent: VRetrievePaymentIntent,
    } as unknown as Stripe;

    return {
      VStripe,
      VElements,
      VCreateElement,
      VPaymentElement,
      VMount,
      VDestroy,
      VConfirmPayment,
      VRetrievePaymentIntent,
      MTrigger: (VEvent: string, VPayload?: unknown) => VListeners.get(VEvent)?.(VPayload),
    };
  }

  async function FSetup(
    VOptions: {
      checkout?: ICheckoutResponse | null;
      confirmResult?: unknown;
      intentStatus?: string;
      destroyThrows?: boolean;
      checkoutError?: string;
      canRetryCheckout?: boolean;
    } = {},
  ) {
    const VMock = FCreateMockStripe({
      confirmResult: VOptions.confirmResult,
      intentStatus: VOptions.intentStatus,
      destroyThrows: VOptions.destroyThrows,
    });
    const VLoadSpy = vi.fn().mockResolvedValue(VMock.VStripe);

    TestBed.configureTestingModule({
      providers: [
        { provide: CStripeLoaderService, useValue: { MLoad: VLoadSpy } },
        {
          provide: CAuthFacade,
          useValue: { VCurrentUser: signal<IUser | null>(VSampleUser).asReadonly() },
        },
      ],
    });

    const VFixture = TestBed.createComponent(CPaymentDetailsCard);
    const VSubmittedSpy = vi.fn();
    const VRetrySpy = vi.fn();
    VFixture.componentInstance.VPaymentSubmitted.subscribe(VSubmittedSpy);
    VFixture.componentInstance.VRetryCheckout.subscribe(VRetrySpy);
    VFixture.componentRef.setInput('totalAmount', 560);
    VFixture.componentRef.setInput('bookingId', 'booking-1');
    if (VOptions.checkout !== undefined) {
      VFixture.componentRef.setInput('checkout', VOptions.checkout);
    } else {
      VFixture.componentRef.setInput('checkout', VSampleCheckout);
    }
    if (VOptions.checkoutError) {
      VFixture.componentRef.setInput('checkoutError', VOptions.checkoutError);
    }
    if (VOptions.canRetryCheckout) {
      VFixture.componentRef.setInput('canRetryCheckout', true);
    }

    await VFixture.whenStable();
    await Promise.resolve();
    await Promise.resolve();
    await VFixture.whenStable();

    const VElement = VFixture.nativeElement as HTMLElement;
    return { VFixture, VElement, VMock, VLoadSpy, VSubmittedSpy, VRetrySpy };
  }

  it('mounts Stripe Payment Element with card first and prefilled billing details, and requires readiness + privacy agreement', async () => {
    const { VFixture, VElement, VMock, VSubmittedSpy } = await FSetup();

    expect(VMock.VCreateElement).toHaveBeenCalledWith(
      'payment',
      expect.objectContaining({
        layout: 'tabs',
        paymentMethodOrder: ['card', 'pix'],
        defaultValues: {
          billingDetails: {
            name: 'Marina Costa',
            email: 'marina.costa@email.com',
          },
        },
      }),
    );
    expect(VMock.VMount).toHaveBeenCalledOnce();
    const VPayBtn = VElement.querySelector('[data-testid="pay-button"]') as HTMLButtonElement;
    expect(VPayBtn.disabled).toBe(true);

    VMock.MTrigger('ready');
    await VFixture.whenStable();
    expect(VPayBtn.disabled).toBe(true);

    const VCheckbox = VElement.querySelector('[data-testid="privacy-checkbox"]') as HTMLInputElement;
    VCheckbox.checked = true;
    VCheckbox.dispatchEvent(new Event('change'));
    await VFixture.whenStable();
    expect(VPayBtn.disabled).toBe(false);

    VPayBtn.click();
    await Promise.resolve();
    await VFixture.whenStable();

    expect(VMock.VConfirmPayment).toHaveBeenCalledWith(
      expect.objectContaining({
        elements: VMock.VElements,
        redirect: 'if_required',
        confirmParams: expect.objectContaining({
          return_url: expect.stringContaining('/bookings/booking-1'),
        }),
      }),
    );
    expect(VSubmittedSpy).toHaveBeenCalledOnce();
  });

  it('emits paymentSubmitted immediately without mounting when PaymentIntent is already succeeded', async () => {
    const { VMock, VSubmittedSpy } = await FSetup({ intentStatus: 'succeeded' });

    expect(VMock.VMount).not.toHaveBeenCalled();
    expect(VSubmittedSpy).toHaveBeenCalledOnce();
  });

  it('does not throw during teardown after a Stripe loaderror or already-destroyed element', async () => {
    const { VFixture, VElement, VMock } = await FSetup({ destroyThrows: true });

    VMock.MTrigger('loaderror', { error: { message: 'Failed' } });
    await VFixture.whenStable();

    expect(VElement.querySelector('[data-testid="payment-error"]')?.textContent).toContain(
      'Could not load the payment form.',
    );
    expect(() => VFixture.destroy()).not.toThrow();
  });

  it('displays an inline error when Stripe declines the payment', async () => {
    const { VFixture, VElement, VMock, VSubmittedSpy } = await FSetup({
      confirmResult: { error: { message: 'Your card was declined.' } },
    });

    VMock.MTrigger('ready');
    const VCheckbox = VElement.querySelector('[data-testid="privacy-checkbox"]') as HTMLInputElement;
    VCheckbox.checked = true;
    VCheckbox.dispatchEvent(new Event('change'));
    await VFixture.whenStable();

    (VElement.querySelector('[data-testid="pay-button"]') as HTMLButtonElement).click();
    await Promise.resolve();
    await VFixture.whenStable();

    expect(VSubmittedSpy).not.toHaveBeenCalled();
    expect(VElement.querySelector('[data-testid="payment-error"]')?.textContent).toContain(
      'Your card was declined.',
    );
  });

  it('shows checkout init error and emits retryCheckout when retryable', async () => {
    const { VElement, VRetrySpy } = await FSetup({
      checkout: null,
      checkoutError: 'The payment provider is unavailable. Try again.',
      canRetryCheckout: true,
    });

    const VErrorBox = VElement.querySelector('[data-testid="checkout-init-error"]') as HTMLElement;
    expect(VErrorBox.textContent).toContain('The payment provider is unavailable.');
    (VErrorBox.querySelector('button') as HTMLButtonElement).click();
    expect(VRetrySpy).toHaveBeenCalledOnce();
  });

  it('destroys the mounted Stripe element when disabled or destroyed', async () => {
    const { VFixture, VMock } = await FSetup();
    VFixture.componentRef.setInput('disabled', true);
    await VFixture.whenStable();

    expect(VMock.VDestroy).toHaveBeenCalledOnce();
  });
});
