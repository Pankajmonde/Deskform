import { create } from "zustand";
import { persist } from "zustand/middleware";
import { coupons, products } from "./data";
import { couponDiscount, calculateTotals } from "./lib/pricing";
export type Item = { id: string; variant: string; quantity: number };
export type Order = {
  id: string;
  date: string;
  method: string;
  items: {
    id: string;
    name: string;
    variant: string;
    quantity: number;
    price: number;
  }[];
  payable: number;
};
type State = {
  items: Item[];
  coupon: string | null;
  order: Order | null;
  notice: string;
  add: (id: string, variant: string) => void;
  quantity: (id: string, variant: string, n: number) => void;
  changeVariant: (id: string, old: string, next: string) => void;
  remove: (id: string, variant: string) => void;
  apply: (code: string | null) => void;
  complete: (order: Order) => void;
  reset: () => void;
};
const valid = (items: Item[]) => {
  const result: Item[] = [];
  for (const i of items) {
    if (
      !i ||
      typeof i !== "object" ||
      !products.some((p) => p.id === i.id && p.variants.includes(i.variant)) ||
      !Number.isInteger(i.quantity) ||
      i.quantity < 1 ||
      i.quantity > 10
    )
      continue;
    const existing = result.find(
      (x) => x.id === i.id && x.variant === i.variant,
    );
    if (existing)
      existing.quantity = Math.min(10, existing.quantity + i.quantity);
    else result.push({ id: i.id, variant: i.variant, quantity: i.quantity });
  }
  return result;
};
const validOrder = (value: unknown): value is Order => {
  if (!value || typeof value !== "object") return false;
  const order = value as Order;
  return (
    typeof order.id === "string" &&
    typeof order.method === "string" &&
    typeof order.date === "string" &&
    Number.isFinite(Date.parse(order.date)) &&
    Number.isInteger(order.payable) &&
    order.payable >= 0 &&
    Array.isArray(order.items) &&
    order.items.length > 0 &&
    order.items.every(
      (i) =>
        i &&
        typeof i.id === "string" &&
        typeof i.name === "string" &&
        typeof i.variant === "string" &&
        Number.isInteger(i.quantity) &&
        i.quantity > 0 &&
        i.quantity <= 10 &&
        Number.isInteger(i.price) &&
        i.price >= 0,
    )
  );
};
export const lines = (items: Item[]) =>
  items.flatMap((i) => {
    const p = products.find((p) => p.id === i.id);
    return p ? [{ ...p, variant: i.variant, quantity: i.quantity }] : [];
  });
const revalidate = (items: Item[], code: string | null) => {
  const c = coupons.find((c) => c.code === code);
  return c && couponDiscount(c, calculateTotals(lines(items)).subtotal) > 0
    ? code
    : null;
};
export const useShop = create<State>()(
  persist(
    (set) => ({
      items: [],
      coupon: null,
      order: null,
      notice: "",
      add: (id, variant) =>
        set((s) => {
          const found = s.items.find(
            (i) => i.id === id && i.variant === variant,
          );
          if (found?.quantity === 10)
            return { notice: "Maximum 10 of each variant." };
          const items = found
            ? s.items.map((i) =>
                i === found ? { ...i, quantity: i.quantity + 1 } : i,
              )
            : [...s.items, { id, variant, quantity: 1 }];
          return { items, notice: "Added to your bag." };
        }),
      quantity: (id, variant, n) =>
        set((s) => {
          const items = s.items.map((i) =>
            i.id === id && i.variant === variant
              ? { ...i, quantity: Math.max(1, Math.min(10, n)) }
              : i,
          );
          const coupon = revalidate(items, s.coupon);
          return {
            items,
            coupon,
            notice:
              s.coupon && !coupon
                ? "Coupon removed because the bag no longer qualifies."
                : "",
          };
        }),
      remove: (id, variant) =>
        set((s) => {
          const items = s.items.filter(
            (i) => !(i.id === id && i.variant === variant),
          );
          const coupon = revalidate(items, s.coupon);
          return {
            items,
            coupon,
            notice:
              s.coupon && !coupon
                ? "Item removed. Coupon no longer qualifies."
                : "Item removed.",
          };
        }),
      changeVariant: (id, old, next) =>
        set((s) => {
          if (old === next) return {};
          const source = s.items.find((i) => i.id === id && i.variant === old);
          const target = s.items.find((i) => i.id === id && i.variant === next);
          if (!source) return {};
          if (target && target.quantity + source.quantity > 10)
            return { notice: "Cannot merge: maximum 10 per variant." };
          return {
            items: s.items
              .filter((i) => i !== source && i !== target)
              .concat({
                id,
                variant: next,
                quantity: source.quantity + (target?.quantity || 0),
              }),
            notice: "Variant updated.",
          };
        }),
      apply: (code) =>
        set({
          coupon: code,
          notice: code ? `${code} applied.` : "Coupon removed.",
        }),
      complete: (order) => set({ order }),
      reset: () => set({ items: [], coupon: null, order: null, notice: "" }),
    }),
    {
      name: "deskform-v1",
      partialize: (s) => ({ items: s.items, coupon: s.coupon, order: s.order }),
      merge: (persisted, current) => {
        const p = persisted as Partial<State> | undefined;
        const items = Array.isArray(p?.items) ? valid(p.items) : [];
        return {
          ...current,
          items,
          coupon: revalidate(
            items,
            typeof p?.coupon === "string" ? p.coupon : null,
          ),
          order: validOrder(p?.order) ? p.order : null,
        };
      },
    },
  ),
);
