import React, { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import {
  ShoppingBag,
  Search,
  X,
  Plus,
  Minus,
  Check,
  ArrowLeft,
} from "lucide-react";
import { products, coupons, type Product } from "./data";
import {
  calculateTotals,
  couponDiscount,
  formatMoney,
  isCodEligible,
} from "./lib/pricing";
import { lines, useShop, type Order } from "./store";
import { demoCards, validDemoCard, validPin, validUpi } from "./lib/validation";
import { useDialog } from "./useDialog";
import "./style.css";

function useTotals() {
  const { items, coupon } = useShop();
  return calculateTotals(
    lines(items),
    coupons.find((c) => c.code === coupon),
  );
}
function Header() {
  const count = useShop((s) => s.items.reduce((a, i) => a + i.quantity, 0));
  return (
    <header className="header">
      <Link className="logo" to="/">
        DESKFORM<span>®</span>
      </Link>
      <span className="header-note">OBJECTS FOR YOUR EVERYDAY</span>
      <Link
        to="/bag"
        className="bag-link"
        aria-label={`Shopping bag, ${count} items`}
      >
        <ShoppingBag size={20} />
        <span>Bag ({count})</span>
      </Link>
    </header>
  );
}
function Footer() {
  return (
    <footer>
      <span>
        DESKFORM® <small>Consider your space.</small>
      </span>
      <span>Made with ❤️ by Pankaj Chandrakant Monde</span>
    </footer>
  );
}
function ProductImage({ product }: { product: Product }) {
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  return (
    <div className="image-wrap">
      {error ? (
        <div className="image-fallback">{product.name}</div>
      ) : (
        <>
          {loading && <div className="image-skeleton" aria-hidden="true" />}
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            onLoad={() => setLoading(false)}
            onError={() => {
              setLoading(false);
              setError(true);
            }}
          />
        </>
      )}
    </div>
  );
}
function VariantDialog({
  product,
  close,
  onAdded,
}: {
  product: Product;
  close: () => void;
  onAdded: () => void;
}) {
  const [variant, setVariant] = useState(product.variants[0]);
  const add = useShop((s) => s.add);
  const dialog = useDialog(close);
  return (
    <div className="overlay" onMouseDown={close}>
      <section
        ref={dialog}
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="variant-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button className="icon close" onClick={close} aria-label="Close">
          <X />
        </button>
        <p className="eyebrow">MAKE IT YOURS</p>
        <h2 id="variant-title">{product.name}</h2>
        <p>Choose a finish</p>
        <div className="choices">
          {product.variants.map((v) => (
            <button
              key={v}
              className={variant === v ? "choice selected" : "choice"}
              onClick={() => setVariant(v)}
            >
              {v}
            </button>
          ))}
        </div>
        <button
          className="primary full"
          onClick={() => {
            add(product.id, variant);
            if (useShop.getState().notice === "Added to your bag.") onAdded();
            close();
          }}
        >
          Add to bag · {formatMoney(product.price)}
        </button>
      </section>
    </div>
  );
}
function Products() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const [selected, setSelected] = useState<Product | null>(null);
  const [flying, setFlying] = useState<Product | null>(null);
  const notice = useShop((s) => s.notice);
  const cats = ["All", ...new Set(products.map((p) => p.category))];
  const filtered = products
    .filter(
      (p) =>
        (category === "All" || p.category === category) &&
        `${p.name} ${p.category}`.toLowerCase().includes(query.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "low"
        ? a.price - b.price
        : sort === "high"
          ? b.price - a.price
          : sort === "discount"
            ? (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp
            : 0,
    );
  return (
    <>
      <main>
        <section className="intro">
          <div>
            <p className="eyebrow">A MORE CONSIDERED WORKSPACE</p>
            <h1>
              Make space
              <br />
              <em>for good work.</em>
            </h1>
          </div>
          <p className="intro-copy">
            Better objects for better workspaces. Thoughtful essentials for
            wherever your ideas take shape.
          </p>
          <span className="intro-index">DESKFORM / COLLECTION 01</span>
        </section>
        <section className="catalog">
          <div className="section-heading">
            <div>
              <p className="eyebrow">THE COLLECTION</p>
              <h2>
                Tools for your space
                <span className="count"> {filtered.length}</span>
              </h2>
            </div>
            <label className="search">
              <Search size={18} />
              <span className="sr-only">Search products</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search the collection"
              />
            </label>
          </div>
          <div className="filters">
            <div className="categories" aria-label="Categories">
              {cats.map((c) => (
                <button
                  key={c}
                  className={c === category ? "active" : ""}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <label className="sort">
              Sort by{" "}
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="featured">Featured</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
                <option value="discount">Highest discount</option>
              </select>
            </label>
          </div>
          {filtered.length ? (
            <div className="grid">
              {filtered.map((p) => (
                <article className="product" key={p.id}>
                  <button
                    className="product-image-button"
                    onClick={() => setSelected(p)}
                    aria-label={`Choose variant for ${p.name}`}
                  >
                    <ProductImage product={p} />
                    <span className="quick-add">
                      <Plus size={18} />
                    </span>
                  </button>
                  <div className="product-meta">
                    <div>
                      <p className="brand">
                        DESKFORM / {p.category.toUpperCase()}
                      </p>
                      <h3>{p.name}</h3>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => setSelected(p)}
                    >
                      Choose
                    </button>
                  </div>
                  <p className="price">
                    {formatMoney(p.price)} <del>{formatMoney(p.mrp)}</del>{" "}
                    <span>
                      {Math.round(((p.mrp - p.price) / p.mrp) * 100)}% off
                    </span>
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty">
              <h3>No objects found.</h3>
              <p>Try a different search or category.</p>
              <button
                className="secondary"
                onClick={() => {
                  setQuery("");
                  setCategory("All");
                }}
              >
                Reset filters
              </button>
            </div>
          )}
        </section>
      </main>
      {selected && (
        <VariantDialog product={selected} close={() => setSelected(null)} onAdded={() => setFlying(selected)} />
      )}
      {flying && <img className="flying-product" src={flying.image} alt="" aria-hidden="true" onAnimationEnd={() => setFlying(null)} />}
      <div className="toast" role="status" aria-live="polite">
        {notice}
      </div>
    </>
  );
}
function Summary({ action }: { action?: React.ReactNode }) {
  const t = useTotals();
  return (
    <aside className="summary">
      <p className="eyebrow">THE DETAILS</p>
      <h2>Order summary</h2>
      <div className="summary-row">
        <span>Total MRP</span>
        <span>{formatMoney(t.mrp)}</span>
      </div>
      <div className="summary-row">
        <span>Product discount</span>
        <span>− {formatMoney(t.productDiscount)}</span>
      </div>
      <div className="summary-row">
        <span>Coupon discount</span>
        <span>− {formatMoney(t.couponDiscount)}</span>
      </div>
      <div className="summary-row">
        <span>Delivery</span>
        <span>{t.delivery ? formatMoney(t.delivery) : "Free"}</span>
      </div>
      <div className="summary-row total">
        <strong>Amount payable</strong>
        <strong>{formatMoney(t.payable)}</strong>
      </div>
      {t.productDiscount + t.couponDiscount > 0 && (
        <p className="saving">
          You save {formatMoney(t.productDiscount + t.couponDiscount)} on this
          order.
        </p>
      )}
      {action}
    </aside>
  );
}
function Back({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link className="back" to={to}>
      <ArrowLeft size={16} /> {children}
    </Link>
  );
}
function Bag() {
  const s = useShop();
  const t = useTotals();
  const remaining = Math.max(0, 100000 - t.subtotal);
  return (
    <main className="page">
      <Back to="/">Continue shopping</Back>
      <div className="page-title">
        <p className="eyebrow">YOUR SELECTION</p>
        <h1>
          Your bag{" "}
          <span className="count">
            ({s.items.reduce((a, i) => a + i.quantity, 0)})
          </span>
        </h1>
      </div>
      {!s.items.length ? (
        <div className="empty">
          <ShoppingBag size={32} />
          <h2>Nothing in here yet.</h2>
          <p>Good work starts with a little room to think.</p>
          <Link className="primary" to="/">
            Explore the collection
          </Link>
        </div>
      ) : (
        <div className="two-col">
          <div>
            <div className="delivery">
              <strong>
                {remaining
                  ? `Add ${formatMoney(remaining)} more for free delivery.`
                  : "Your order qualifies for free delivery."}
              </strong>
              <div className="progress">
                <span
                  style={{
                    width: `${Math.min(100, (t.subtotal / 100000) * 100)}%`,
                  }}
                />
              </div>
              <small>Free delivery on merchandise above ₹999</small>
            </div>
            {lines(s.items).map((p) => (
              <article className="bag-item" key={p.id + p.variant}>
                <ProductImage product={p} />
                <div>
                  <p className="brand">DESKFORM</p>
                  <h2 className="item-name">{p.name}</h2>
                  <label className="variant-label">
                    Finish{" "}
                    <select
                      value={p.variant}
                      onChange={(e) =>
                        s.changeVariant(p.id, p.variant, e.target.value)
                      }
                    >
                      {p.variants.map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </label>
                  <div className="item-actions">
                    <div className="stepper">
                      <button
                        aria-label={`Decrease ${p.name} quantity`}
                        disabled={p.quantity <= 1}
                        onClick={() =>
                          s.quantity(p.id, p.variant, p.quantity - 1)
                        }
                      >
                        <Minus size={15} />
                      </button>
                      <span>{p.quantity}</span>
                      <button
                        aria-label={`Increase ${p.name} quantity`}
                        disabled={p.quantity >= 10}
                        onClick={() =>
                          s.quantity(p.id, p.variant, p.quantity + 1)
                        }
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => s.remove(p.id, p.variant)}
                    >
                      Remove
                    </button>
                  </div>
                  <small>Maximum 10 per variant</small>
                </div>
                <strong>{formatMoney(p.price)}</strong>
              </article>
            ))}
            <div className="coupon-link">
              <div>
                <strong>
                  {s.coupon ? `${s.coupon} applied` : "Have a coupon?"}
                </strong>
                <p>Find the best offer for your bag.</p>
              </div>
              <div>
                {s.coupon && (
                  <button className="text-button" onClick={() => s.apply(null)}>
                    Remove{" "}
                  </button>
                )}
                <Link to="/coupons">{s.coupon ? "Change" : "View offers"}</Link>
              </div>
            </div>
            <p role="status">{s.notice}</p>
          </div>
          <Summary
            action={
              <Link className="primary full" to="/checkout">
                Continue to checkout · {formatMoney(t.payable)}
              </Link>
            }
          />
        </div>
      )}
    </main>
  );
}
function Coupons() {
  const s = useShop();
  const nav = useNavigate();
  const subtotal = useTotals().subtotal;
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const best = Math.max(...coupons.map((c) => couponDiscount(c, subtotal)));
  const apply = (raw: string) => {
    const c = coupons.find((x) => x.code === raw.trim().toUpperCase());
    if (!c) {
      setError("Code not recognised. Check and try again.");
      return;
    }
    if (Date.now() > Date.parse(c.expires)) {
      setError("This coupon has expired.");
      return;
    }
    if (subtotal < c.minimum) {
      setError(
        `Add ${formatMoney(c.minimum - subtotal)} more to unlock this offer.`,
      );
      return;
    }
    s.apply(c.code);
    nav("/bag");
  };
  return (
    <main className="page narrow">
      <Back to="/bag">Back to bag</Back>
      <div className="page-title">
        <p className="eyebrow">A LITTLE SOMETHING EXTRA</p>
        <h1>Offers for you.</h1>
        <p>One offer at a time. We’ll help you find the best fit.</p>
      </div>
      <form
        className="code-form"
        onSubmit={(e) => {
          e.preventDefault();
          apply(code);
        }}
      >
        <label className="sr-only" htmlFor="coupon-code">
          Coupon code
        </label>
        <input
          id="coupon-code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Enter coupon code"
        />
        <button className="primary">Apply code</button>
      </form>
      <p className="error" role="alert">
        {error}
      </p>
      {[true, false].map((available) => (
        <section key={String(available)}>
          <h2 className="coupon-heading">
            {available ? "Available" : "Unavailable"} offers
          </h2>
          <div className="coupon-grid">
            {coupons
              .filter((c) => couponDiscount(c, subtotal) > 0 === available)
              .map((c) => (
                <article className="ticket" key={c.code}>
                  <div className="ticket-top">
                    <strong>{c.code}</strong>
                    {available && couponDiscount(c, subtotal) === best && (
                      <span className="badge">BEST OFFER</span>
                    )}
                  </div>
                  <h3>{c.title}</h3>
                  <p>{c.description}</p>
                  <small>
                    Minimum {formatMoney(c.minimum)} · Expires{" "}
                    {new Date(c.expires).toLocaleDateString("en-IN")}
                  </small>
                  <div className="ticket-bottom">
                    {available ? (
                      <>
                        <span>
                          Save {formatMoney(couponDiscount(c, subtotal))}
                        </span>
                        <button onClick={() => apply(c.code)}>Apply</button>
                      </>
                    ) : (
                      <span>
                        {Date.now() > Date.parse(c.expires)
                          ? "This coupon has expired."
                          : `Add ${formatMoney(c.minimum - subtotal)} more to unlock.`}
                      </span>
                    )}
                  </div>
                </article>
              ))}
          </div>
        </section>
      ))}
    </main>
  );
}
type Address = { name: string; street: string; city: string; pin: string };
const demoAddress: Address = {
  name: "Aarav Demo",
  street: "12 Sample Lane",
  city: "Pune, Maharashtra",
  pin: "411001",
};
const banks = [
  "SBI",
  "HDFC Bank",
  "ICICI Bank",
  "Axis Bank",
  "Kotak Mahindra Bank",
  "Bank of Baroda",
  "Canara Bank",
  "Punjab National Bank",
  "Union Bank of India",
];
function Checkout() {
  const s = useShop();
  const t = useTotals();
  const nav = useNavigate();
  const [address, setAddress] = useState(demoAddress);
  const [draft, setDraft] = useState(demoAddress);
  const [editing, setEditing] = useState(false);
  const [addressError, setAddressError] = useState("");
  const [method, setMethod] = useState("");
  const [upi, setUpi] = useState("");
  const [app, setApp] = useState("");
  const [bank, setBank] = useState("");
  const [card, setCard] = useState("");
  const [holder, setHolder] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [processing, setProcessing] = useState(false);
  const paymentLock = useRef(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  if (s.order) return <Navigate to="/success" replace />;
  if (!s.items.length) return <Navigate to="/bag" replace />;
  const validAddress =
    Object.values(address).every(Boolean) && validPin(address.pin);
  const fixture = validDemoCard(card, holder, expiry, cvv);
  const validPayment =
    method === "UPI"
      ? !!app || validUpi(upi)
      : method === "Card"
        ? fixture
        : method === "Net banking"
          ? !!bank
          : method === "Cash on delivery"
            ? isCodEligible(t.payable)
            : false;
  const clear = () => {
    setUpi("");
    setApp("");
    setBank("");
    setCard("");
    setHolder("");
    setExpiry("");
    setCvv("");
    setError("");
  };
  const pay = async () => {
    if (
      paymentLock.current ||
      processing ||
      submitted ||
      !validAddress ||
      !validPayment
    )
      return;
    paymentLock.current = true;
    setProcessing(true);
    setError("");
    await new Promise((r) => setTimeout(r, 1000));
    if (method === "UPI" && !app && upi.toLowerCase() === "fail@upi") {
      paymentLock.current = false;
      setProcessing(false);
      setError(
        "This simulated payment failed. Check your details and try again.",
      );
      return;
    }
    setSubmitted(true);
    const order: Order = {
      id: `DF-${Date.now().toString(36).toUpperCase()}`,
      date: new Date().toISOString(),
      method: method === "UPI" ? (app ? `UPI · ${app}` : "UPI") : method,
      items: lines(s.items).map(({ id, name, variant, quantity, price }) => ({
        id,
        name,
        variant,
        quantity,
        price,
      })),
      payable: t.payable,
    };
    clear();
    s.complete(order);
    nav("/success", { replace: true });
  };
  return (
    <main className="page">
      <Back to="/bag">Back to bag</Back>
      <div className="page-title">
        <p className="eyebrow">ALMOST THERE</p>
        <h1>Checkout.</h1>
        <p>Everything here is simulated. Please use fictional details only.</p>
      </div>
      <div className="two-col">
        <div>
          <section className="checkout-section">
            <div className="section-line">
              <h2>Delivery address</h2>
              <button
                className="text-button"
                onClick={() => {
                  setDraft(address);
                  setEditing(true);
                }}
              >
                Edit / add
              </button>
            </div>
            {editing ? (
              <form
                className="form-grid"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (
                    !Object.values(draft).every((v) => v.trim()) ||
                    !validPin(draft.pin)
                  ) {
                    setAddressError(
                      "Complete every field and enter a six-digit PIN.",
                    );
                    return;
                  }
                  setAddress(draft);
                  setEditing(false);
                  setAddressError("");
                }}
              >
                {(["name", "street", "city", "pin"] as const).map((k) => (
                  <label key={k}>
                    {k === "pin"
                      ? "PIN code"
                      : k === "street"
                        ? "Street address"
                        : k === "city"
                          ? "City and state"
                          : "Demo name"}
                    <input
                      value={draft[k]}
                      onChange={(e) =>
                        setDraft({ ...draft, [k]: e.target.value })
                      }
                    />
                  </label>
                ))}
                <p className="error" role="alert">
                  {addressError}
                </p>
                <div>
                  <button className="primary">Save demo address</button>{" "}
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => setEditing(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="address">
                <strong>{address.name}</strong>
                <p>
                  {address.street}
                  <br />
                  {address.city} — {address.pin}
                </p>
                <small>Fictional demo address</small>
              </div>
            )}
          </section>
          <section className="checkout-section">
            <h2>Payment method</h2>
            <p className="demo-notice">
              Demo checkout. Use test payment details only.
            </p>
            <div className="methods">
              {["UPI", "Card", "Net banking", "Cash on delivery"].map((m) => (
                <label key={m} className="method">
                  <input
                    type="radio"
                    name="method"
                    checked={method === m}
                    disabled={
                      m === "Cash on delivery" && !isCodEligible(t.payable)
                    }
                    onChange={() => {
                      clear();
                      setMethod(m);
                    }}
                  />
                  <span>
                    {m}
                    {m === "Cash on delivery" && !isCodEligible(t.payable) && (
                      <small>Available only below ₹5,000.</small>
                    )}
                  </span>
                </label>
              ))}
            </div>
            {method === "UPI" && (
              <div className="payment-fields">
                <p>Choose a demo app or enter a UPI ID.</p>
                <div className="choices">
                  {["Google Pay", "PhonePe", "Paytm"].map((a) => (
                    <button
                      type="button"
                      key={a}
                      className={app === a ? "choice selected" : "choice"}
                      onClick={() => {
                        setApp(a);
                        setUpi("");
                      }}
                    >
                      {a}
                    </button>
                  ))}
                </div>
                <label>
                  UPI ID{" "}
                  <input
                    placeholder="demo@upi"
                    value={upi}
                    onChange={(e) => {
                      setUpi(e.target.value);
                      setApp("");
                    }}
                  />
                </label>
                <small>Use fail@upi to simulate a failure.</small>
              </div>
            )}
            {method === "Card" && (
              <div className="payment-fields">
                <p>Only the built-in fictional card fixtures are accepted.</p>
                <div className="choices">
                  {demoCards.map((c) => (
                    <button
                      key={c.brand}
                      className="secondary"
                      onClick={() => {
                        setCard(c.number.replace(/(.{4})/g, "$1 ").trim());
                        setHolder(c.name);
                        setExpiry(c.expiry);
                        setCvv(c.cvv);
                      }}
                    >
                      Autofill {c.brand}
                    </button>
                  ))}
                </div>
                <div className="form-grid">
                  <label>
                    Card number{" "}
                    <input
                      inputMode="numeric"
                      autoComplete="off"
                      value={card}
                      onChange={(e) =>
                        setCard(
                          e.target.value
                            .replace(/\D/g, "")
                            .slice(0, 16)
                            .replace(/(.{4})/g, "$1 ")
                            .trim(),
                        )
                      }
                    />
                  </label>
                  <label>
                    Cardholder name{" "}
                    <input
                      autoComplete="off"
                      value={holder}
                      onChange={(e) => setHolder(e.target.value)}
                    />
                  </label>
                  <label>
                    Expiry (MM/YY){" "}
                    <input
                      placeholder="MM/YY"
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value)}
                    />
                  </label>
                  <label>
                    CVV{" "}
                    <input
                      type="password"
                      inputMode="numeric"
                      autoComplete="off"
                      value={cvv}
                      onChange={(e) =>
                        setCvv(e.target.value.replace(/\D/g, "").slice(0, 3))
                      }
                    />
                  </label>
                </div>
                {card && (
                  <small>
                    {card.startsWith("4")
                      ? "Visa"
                      : card.startsWith("5")
                        ? "Mastercard"
                        : card.startsWith("6")
                          ? "RuPay"
                          : "Unknown card"}{" "}
                    · Demo fixtures only
                  </small>
                )}
              </div>
            )}
            {method === "Net banking" && (
              <div className="payment-fields">
                <label>
                  Select your demo bank
                  <select
                    value={bank}
                    onChange={(e) => setBank(e.target.value)}
                  >
                    <option value="">Choose a bank</option>
                    {banks.map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                </label>
              </div>
            )}
            <p className="error" role="alert">
              {error}
            </p>
          </section>
        </div>
        <Summary
          action={
            <button
              className="primary full"
              disabled={
                !validAddress ||
                !validPayment ||
                processing ||
                submitted ||
                editing
              }
              onClick={pay}
            >
              {processing
                ? "Processing…"
                : method === "Cash on delivery"
                  ? `Place order · ${formatMoney(t.payable)}`
                  : `Pay ${formatMoney(t.payable)}`}
            </button>
          }
        />
      </div>
    </main>
  );
}
function Success() {
  const s = useShop();
  if (!s.order)
    return (
      <main className="page">
        <div className="empty">
          <h1>No completed order yet.</h1>
          <p>Your mock receipt will appear here after checkout.</p>
          <Link className="primary" to="/">
            Browse products
          </Link>
        </div>
      </main>
    );
  const o = s.order;
  const delivery = new Date(o.date);
  delivery.setDate(delivery.getDate() + 5);
  return (
    <main className="page narrow success">
      <div className="success-mark">
        <Check size={32} />
      </div>
      <p className="eyebrow">ORDER CONFIRMED</p>
      <h1>
        Good things
        <br />
        <em>are on their way.</em>
      </h1>
      <p>Your demo order is complete. Thanks for making space with us.</p>
      <div className="receipt">
        <div className="receipt-grid">
          <div>
            <small>ORDER ID</small>
            <strong>{o.id}</strong>
          </div>
          <div>
            <small>
              {o.method === "Cash on delivery"
                ? "DUE ON DELIVERY"
                : "AMOUNT PAID"}
            </small>
            <strong>{formatMoney(o.payable)}</strong>
          </div>
          <div>
            <small>PAYMENT</small>
            <strong>{o.method}</strong>
          </div>
          <div>
            <small>ORDERED</small>
            <strong>{new Date(o.date).toLocaleString("en-IN")}</strong>
          </div>
        </div>
        <h2>In your order</h2>
        {o.items.map((p) => (
          <div className="receipt-item" key={p.id + p.variant}>
            <span>
              {p.name}
              <small>
                {p.variant} · Qty {p.quantity}
              </small>
            </span>
            <strong>{formatMoney(p.price * p.quantity)}</strong>
          </div>
        ))}
        <div className="summary-row total">
          <strong>Order total</strong>
          <strong>{formatMoney(o.payable)}</strong>
        </div>
        <p>
          Estimated delivery:{" "}
          {delivery.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      </div>
      <Link className="primary" to="/" onClick={s.reset}>
        Continue shopping
      </Link>
    </main>
  );
}
function App() {
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<Products />} />
        <Route path="/bag" element={<Bag />} />
        <Route path="/coupons" element={<Coupons />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/success" element={<Success />} />
        <Route
          path="*"
          element={
            <main className="page">
              <div className="empty">
                <h1>Page not found.</h1>
                <Link className="primary" to="/">
                  Return to the collection
                </Link>
              </div>
            </main>
          }
        />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
