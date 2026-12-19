import { describe, expect, it } from 'vitest';
import { calculateTotals, couponDiscount, isCodEligible } from '../../src/lib/pricing';

describe('pricing boundaries', () => {
  it('charges delivery at ₹999 and not at ₹1,000', () => {
    expect(calculateTotals([{ mrp: 99900, price: 99900, quantity: 1 }]).delivery).toBe(4900);
    expect(calculateTotals([{ mrp: 100000, price: 100000, quantity: 1 }]).delivery).toBe(0);
    expect(calculateTotals([]).payable).toBe(0);
  });
  it('caps percentage coupons and validates expiry', () => {
    const coupon = { code: 'TEST', minimum: 0, expires: '2030-01-01T00:00:00Z', kind: 'percent' as const, value: 15, cap: 30000 };
    expect(couponDiscount(coupon, 300000, new Date('2029-01-01'))).toBe(30000);
    expect(couponDiscount(coupon, 300000, new Date('2031-01-01'))).toBe(0);
  });
  it('limits cash on delivery below ₹5,000', () => {
    expect(isCodEligible(499900)).toBe(true);
    expect(isCodEligible(500000)).toBe(false);
  });
});
