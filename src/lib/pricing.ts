/** All monetary values in this module are integer paise. */
export type PriceLine = { mrp: number; price: number; quantity: number };
export type Coupon = {
  code: string;
  minimum: number;
  expires: string;
  kind: "flat" | "percent";
  value: number;
  cap?: number;
};

export function couponDiscount(
  coupon: Coupon | undefined,
  subtotal: number,
  now = new Date(),
): number {
  if (
    !coupon ||
    subtotal < coupon.minimum ||
    now.getTime() > Date.parse(coupon.expires)
  )
    return 0;
  const discount =
    coupon.kind === "flat"
      ? coupon.value
      : Math.round((subtotal * coupon.value) / 100);
  return Math.max(0, Math.min(subtotal, discount, coupon.cap ?? Infinity));
}

export function calculateTotals(
  lines: PriceLine[],
  coupon?: Coupon,
  now = new Date(),
) {
  const mrp = lines.reduce((sum, line) => sum + line.mrp * line.quantity, 0);
  const subtotal = lines.reduce(
    (sum, line) => sum + line.price * line.quantity,
    0,
  );
  const productDiscount = mrp - subtotal;
  const discount = couponDiscount(coupon, subtotal, now);
  const delivery = subtotal === 0 || subtotal > 99900 ? 0 : 4900;
  return {
    mrp,
    subtotal,
    productDiscount,
    couponDiscount: discount,
    delivery,
    payable: Math.max(0, subtotal - discount + delivery),
  };
}

export const formatMoney = (paise: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: paise % 100 ? 2 : 0,
  }).format(paise / 100);
export const isCodEligible = (payable: number) =>
  payable > 0 && payable < 500000;
