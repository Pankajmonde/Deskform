import { beforeEach, describe, expect, it } from "vitest";
import { useShop } from "../../src/store";
import { coupons } from "../../src/data";
import { couponDiscount } from "../../src/lib/pricing";

describe("bag and offers", () => {
  beforeEach(() =>
    useShop.setState({ items: [], coupon: null, order: null, notice: "" }),
  );
  it("increments, caps and merges variants", () => {
    const s = useShop.getState();
    s.add("mouse", "Graphite");
    s.add("mouse", "Cloud");
    s.quantity("mouse", "Graphite", 3);
    s.changeVariant("mouse", "Graphite", "Cloud");
    expect(useShop.getState().items).toEqual([
      { id: "mouse", variant: "Cloud", quantity: 4 },
    ]);
    s.quantity("mouse", "Cloud", 99);
    expect(useShop.getState().items[0].quantity).toBe(10);
  });
  it("replaces a coupon and removes it when the bag no longer qualifies", () => {
    const s = useShop.getState();
    s.add("mouse", "Cloud");
    s.apply("FIRST100");
    s.apply("DESK200");
    expect(useShop.getState().coupon).toBe("DESK200");
    s.remove("mouse", "Cloud");
    expect(useShop.getState().coupon).toBeNull();
    expect(useShop.getState().notice).toMatch(/no longer qualifies/);
  });
  it("finds the best actual savings rather than the largest headline", () => {
    const subtotal = 200000;
    const sorted = coupons
      .map((c) => ({
        code: c.code,
        saving: couponDiscount(c, subtotal, new Date("2029-01-01")),
      }))
      .sort((a, b) => b.saving - a.saving);
    expect(sorted[0]).toEqual({ code: "FOCUS15", saving: 30000 });
  });
});
