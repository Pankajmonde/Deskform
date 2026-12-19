import { describe, expect, it } from "vitest";
import {
  calculateTotals,
  couponDiscount,
  isCodEligible,
} from "../../src/lib/pricing";

describe("pricing boundaries", () => {
  it("charges delivery at ₹999 and not at ₹1,000", () => {
    expect(
      calculateTotals([{ mrp: 99900, price: 99900, quantity: 1 }]).delivery,
    ).toBe(4900);
    expect(
      calculateTotals([{ mrp: 100000, price: 100000, quantity: 1 }]).delivery,
    ).toBe(0);
    expect(calculateTotals([]).payable).toBe(0);
  });
  it("caps percentage coupons and validates expiry", () => {
    const coupon = {
      code: "TEST",
      minimum: 0,
      expires: "2030-01-01T00:00:00Z",
      kind: "percent" as const,
      value: 15,
      cap: 30000,
    };
    expect(couponDiscount(coupon, 300000, new Date("2029-01-01"))).toBe(30000);
    expect(couponDiscount(coupon, 300000, new Date("2031-01-01"))).toBe(0);
  });
  it("limits cash on delivery below ₹5,000", () => {
    expect(isCodEligible(499900)).toBe(true);
    expect(isCodEligible(500000)).toBe(false);
  });
  it("calculates all totals from quantities in paise", () => {
    const result = calculateTotals(
      [{ mrp: 149900, price: 119900, quantity: 2 }],
      {
        code: "SAVE",
        minimum: 49900,
        expires: "2035-01-01T00:00:00Z",
        kind: "flat",
        value: 10000,
      },
      new Date("2030-01-01"),
    );
    expect(result).toEqual({
      mrp: 299800,
      subtotal: 239800,
      productDiscount: 60000,
      couponDiscount: 10000,
      delivery: 0,
      payable: 229800,
    });
  });
  it("checks minimums before discount and never discounts beyond merchandise", () => {
    const coupon = {
      code: "SAVE",
      minimum: 49900,
      expires: "2035-01-01T00:00:00Z",
      kind: "flat" as const,
      value: 100000,
    };
    expect(couponDiscount(coupon, 49800, new Date("2030-01-01"))).toBe(0);
    expect(couponDiscount(coupon, 49900, new Date("2030-01-01"))).toBe(49900);
  });
  it("uses pre-coupon subtotal for free delivery", () => {
    const coupon = {
      code: "SAVE",
      minimum: 0,
      expires: "2035-01-01T00:00:00Z",
      kind: "flat" as const,
      value: 90000,
    };
    expect(
      calculateTotals(
        [{ mrp: 100000, price: 100000, quantity: 1 }],
        coupon,
        new Date("2030-01-01"),
      ).delivery,
    ).toBe(0);
  });
});
