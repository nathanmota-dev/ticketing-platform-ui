import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Appearance, Stripe, StripeElements, StripePaymentElement } from '@stripe/stripe-js';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';
import { CButton } from '../../../../core/components/button/button';
import { ICheckoutResponse } from '../../../../core/interfaces/booking/checkout-response';
import { CAuthFacade } from '../../../../core/services/auth-facade';
import { CStripeLoaderService } from '../../services/stripe-loader-service';

const VStripeAppearance: Appearance = {
  theme: 'stripe',
  variables: {
    colorPrimary: '#4b4fa8',
    colorBackground: '#ffffff',
    colorText: '#222222',
    colorTextSecondary: '#6a6a6a',
    colorDanger: '#b70404',
    fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
    borderRadius: '12px',
    spacingUnit: '4px',
  },
  rules: {
    '.Input': {
      borderColor: '#cecece',
      boxShadow: 'none',
      padding: '12px 16px',
    },
    '.Input:focus': {
      borderColor: '#4b4fa8',
      boxShadow: '0 0 0 1px #4b4fa8',
    },
    '.Tab': {
      borderColor: '#e7e7e7',
      borderRadius: '12px',
    },
    '.Tab--selected': {
      borderColor: '#4b4fa8',
      boxShadow: '0 0 0 1px #4b4fa8',
    },
  },
};

/**
 * Payment form column of the Checkout page backed by Stripe.js Payment Element (supports credit
 * card and Pix according to the PaymentIntent and Stripe account configuration).
 */
@Component({
  selector: 'app-payment-details-card',
  imports: [CButton, CurrencyPipe, HlmSkeleton],
  templateUrl: './payment-details-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CPaymentDetailsCard {
  readonly VTotalAmount = input.required<number>({ alias: 'totalAmount' });
  readonly VBookingId = input.required<string>({ alias: 'bookingId' });
  readonly VCheckout = input<ICheckoutResponse | null>(null, { alias: 'checkout' });
  readonly VCheckoutLoading = input(false, { alias: 'checkoutLoading' });
  readonly VCheckoutError = input('', { alias: 'checkoutError' });
  readonly VCanRetryCheckout = input(false, { alias: 'canRetryCheckout' });
  readonly VDisabled = input(false, { alias: 'disabled' });

  readonly VPaymentSubmitted = output<void>({ alias: 'paymentSubmitted' });
  readonly VSubmittingChange = output<boolean>({ alias: 'submittingChange' });
  readonly VRetryCheckout = output<void>({ alias: 'retryCheckout' });

  private readonly VStripeLoader = inject(CStripeLoaderService);
  private readonly VAuthFacade = inject(CAuthFacade);
  private readonly VDestroyRef = inject(DestroyRef);
  private readonly VStripeContainer = viewChild<ElementRef<HTMLDivElement>>('stripeContainer');

  protected readonly VAgreed = signal(false);
  protected readonly VElementReady = signal(false);
  protected readonly VElementLoading = signal(false);
  protected readonly VStripeError = signal('');
  protected readonly VSubmitting = signal(false);

  protected readonly VShowSkeleton = computed(
    () => !this.VDisabled() && (this.VCheckoutLoading() || this.VElementLoading()),
  );

  protected readonly VCanSubmit = computed(
    () =>
      !this.VDisabled() &&
      !this.VSubmitting() &&
      !this.VCheckoutLoading() &&
      !this.VCheckoutError() &&
      this.VElementReady() &&
      this.VAgreed(),
  );

  private VStripe: Stripe | null = null;
  private VElements: StripeElements | null = null;
  private VPaymentElement: StripePaymentElement | null = null;
  private VMountedSecret = '';
  private VMountGeneration = 0;

  constructor() {
    this.VDestroyRef.onDestroy(() => {
      this.VMountGeneration++;
      this.MTeardownElement();
    });

    effect(() => {
      const VCheckout = this.VCheckout();
      const VDisabled = this.VDisabled();
      const VContainer = this.VStripeContainer()?.nativeElement;

      if (VDisabled || !VCheckout || !VContainer) {
        if (this.VMountedSecret) {
          this.VMountGeneration++;
          this.MTeardownElement();
        }
        return;
      }

      if (this.VMountedSecret === VCheckout.clientSecret) {
        return;
      }

      void this.MMountPaymentElement(VCheckout, VContainer);
    });
  }

  MToggleAgreed(VEvent: Event): void {
    this.VAgreed.set((VEvent.target as HTMLInputElement).checked);
  }

  async MSubmit(VEvent: Event): Promise<void> {
    VEvent.preventDefault();
    if (!this.VCanSubmit() || !this.VStripe || !this.VElements) {
      return;
    }

    this.VStripeError.set('');
    this.VSubmitting.set(true);
    this.VSubmittingChange.emit(true);

    try {
      const VResult = await this.VStripe.confirmPayment({
        elements: this.VElements,
        confirmParams: {
          return_url: `${window.location.origin}/bookings/${encodeURIComponent(this.VBookingId())}`,
        },
        redirect: 'if_required',
      });

      if (VResult.error) {
        this.VStripeError.set(
          VResult.error.message ??
            'Your payment could not be completed. Check your details and try again.',
        );
        this.VSubmitting.set(false);
        this.VSubmittingChange.emit(false);
        return;
      }

      this.VSubmitting.set(false);
      this.VSubmittingChange.emit(false);
      this.VPaymentSubmitted.emit();
    } catch {
      this.VStripeError.set('Unable to reach the payment provider. Please try again.');
      this.VSubmitting.set(false);
      this.VSubmittingChange.emit(false);
    }
  }

  MRetry(): void {
    this.VStripeError.set('');
    this.VRetryCheckout.emit();
  }

  private async MMountPaymentElement(
    VCheckout: ICheckoutResponse,
    VContainer: HTMLDivElement,
  ): Promise<void> {
    const VGeneration = ++this.VMountGeneration;
    this.MTeardownElement();
    this.VStripeError.set('');
    this.VElementReady.set(false);
    this.VElementLoading.set(true);

    try {
      const VStripe = await this.VStripeLoader.MLoad(VCheckout.publishableKey);
      if (VGeneration !== this.VMountGeneration) {
        return;
      }
      if (!VStripe) {
        this.VElementLoading.set(false);
        this.VStripeError.set('Failed to initialize the payment form. Please try again.');
        return;
      }

      // If the buyer returned to checkout while Stripe has already captured or is processing
      // this PaymentIntent (awaiting webhook), jump straight to the confirmation screen.
      if (typeof VStripe.retrievePaymentIntent === 'function') {
        const VRetrieved = await VStripe.retrievePaymentIntent(VCheckout.clientSecret);
        if (VGeneration !== this.VMountGeneration) {
          return;
        }
        const VIntentStatus = VRetrieved.paymentIntent?.status;
        if (VIntentStatus === 'succeeded' || VIntentStatus === 'processing') {
          this.VElementLoading.set(false);
          this.VPaymentSubmitted.emit();
          return;
        }
      }

      const VUser = this.VAuthFacade.VCurrentUser();
      const VElements = VStripe.elements({
        clientSecret: VCheckout.clientSecret,
        appearance: VStripeAppearance,
        locale: 'en',
      });
      const VPaymentElement = VElements.create('payment', {
        layout: 'tabs',
        paymentMethodOrder: ['card', 'pix'],
        defaultValues: {
          billingDetails: {
            name: VUser?.name ?? '',
            email: VUser?.email ?? '',
          },
        },
      });

      VPaymentElement.on('ready', () => {
        if (VGeneration !== this.VMountGeneration) {
          return;
        }
        this.VElementLoading.set(false);
        this.VElementReady.set(true);
      });

      VPaymentElement.on('loaderror', (VEvent) => {
        if (VGeneration !== this.VMountGeneration) {
          return;
        }
        // Stripe destroys the element internally on loaderror; drop our reference so teardown won't throw.
        this.VPaymentElement = null;
        this.VElementLoading.set(false);
        this.VElementReady.set(false);

        const VIntentStatus = VEvent?.error?.payment_intent?.status;
        if (VIntentStatus === 'succeeded' || VIntentStatus === 'processing') {
          this.VPaymentSubmitted.emit();
          return;
        }
        this.VStripeError.set('Could not load the payment form. Please try again.');
      });

      VPaymentElement.mount(VContainer);
      this.VStripe = VStripe;
      this.VElements = VElements;
      this.VPaymentElement = VPaymentElement;
      this.VMountedSecret = VCheckout.clientSecret;
    } catch {
      if (VGeneration !== this.VMountGeneration) {
        return;
      }
      this.VElementLoading.set(false);
      this.VStripeError.set('Failed to initialize the payment form. Please try again.');
    }
  }

  private MTeardownElement(): void {
    const VElement = this.VPaymentElement;
    this.VPaymentElement = null;
    this.VElements = null;
    this.VStripe = null;
    this.VMountedSecret = '';
    this.VElementReady.set(false);
    this.VElementLoading.set(false);

    if (VElement) {
      try {
        VElement.destroy();
      } catch {
        // Element may already have been destroyed by Stripe after a loaderror.
      }
    }
  }
}
