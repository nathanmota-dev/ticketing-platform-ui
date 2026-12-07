import { Injectable } from '@angular/core';
import { loadStripe, Stripe } from '@stripe/stripe-js';

/** Loads and caches Stripe.js instances per publishable key for the checkout Payment Element. */
@Injectable({ providedIn: 'root' })
export class CStripeLoaderService {
  private readonly VCache = new Map<string, Promise<Stripe | null>>();

  MLoad(VPublishableKey: string): Promise<Stripe | null> {
    const VExisting = this.VCache.get(VPublishableKey);
    if (VExisting) {
      return VExisting;
    }
    const VPromise = loadStripe(VPublishableKey);
    this.VCache.set(VPublishableKey, VPromise);
    return VPromise;
  }
}
