import { TestBed } from '@angular/core/testing';
import { loadStripe, Stripe } from '@stripe/stripe-js';
import { CStripeLoaderService } from './stripe-loader-service';

vi.mock('@stripe/stripe-js', () => ({
  loadStripe: vi.fn(),
}));

describe('CStripeLoaderService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads Stripe once per publishable key and caches the promise', async () => {
    const VFakeStripe = { confirmPayment: vi.fn() } as unknown as Stripe;
    vi.mocked(loadStripe).mockResolvedValue(VFakeStripe);

    const VService = TestBed.inject(CStripeLoaderService);
    const VFirst = await VService.MLoad('pk_test_123');
    const VSecond = await VService.MLoad('pk_test_123');

    expect(VFirst).toBe(VFakeStripe);
    expect(VSecond).toBe(VFakeStripe);
    expect(loadStripe).toHaveBeenCalledTimes(1);
    expect(loadStripe).toHaveBeenCalledWith('pk_test_123');
  });
});
