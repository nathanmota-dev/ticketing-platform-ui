/**
 * Answer of `POST /api/bookings/{id}/checkout` (`CheckoutResponse`):
 * what the front end needs to pay with Stripe.js Payment Element (card or Pix).
 */
export interface ICheckoutResponse {
  paymentId: string;
  clientSecret: string;
  publishableKey: string;
  amount: number;
  currency: string;
  expiresAt: string;
}
