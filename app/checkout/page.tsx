import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cartProductPath, checkoutCartInput, type CheckoutCartItem } from "../../mcp/cart-input";
import { getCatalogLot } from "../catalog-store";
import { listings } from "../fleek-data";
import "./preview-checkout.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Checkout preview | Fleek" };

const currency = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

type CheckoutProps = { searchParams: Promise<{ cart?: string | string[] }> };
type CheckoutLine = {
  item: CheckoutCartItem;
  title: string;
  image: string;
  pieces: number;
  priceInPence: number;
};

function parseCart(raw: string | string[] | undefined): CheckoutCartItem[] | null {
  if (raw === undefined) return [];
  if (typeof raw !== "string" || raw.length > 4096) return null;

  try {
    const value: unknown = JSON.parse(raw);
    if (Array.isArray(value) && value.length === 0) return [];
    const parsed = checkoutCartInput.safeParse(value);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

async function quoteLine(item: CheckoutCartItem): Promise<CheckoutLine | string> {
  if (!item.offerId) {
    const lot = listings.find(({ id }) => id === item.listingId);
    if (!lot) return "Choose an exact offer for each demo bundle in your cart.";
    return {
      item,
      title: lot.title,
      image: lot.image,
      pieces: lot.quantity ?? Math.round(lot.price / lot.unit),
      priceInPence: Math.round(lot.price * 100),
    };
  }

  const lot = await getCatalogLot(item.listingId);
  if (!lot || lot.status !== "active") return "One of the listings in this cart is unavailable.";
  const offer = lot.variants.find(({ id }) => id === item.offerId);
  if (!offer || offer.stock < 1) return `The selected offer for ${lot.title} is unavailable.`;
  if (item.bundles > offer.stock) {
    return `The selected offer for ${lot.title} has ${offer.stock} ${offer.stock === 1 ? "bundle" : "bundles"} available.`;
  }
  return {
    item,
    title: lot.title,
    image: lot.image,
    pieces: offer.quantity,
    priceInPence: Math.round(offer.price * 100),
  };
}

function CheckoutNotice({ children, error = false }: { children: string; error?: boolean }) {
  return (
    <div className="checkout-preview-notice" role={error ? "alert" : undefined}>
      <p>{children}</p>
      {!error && <Link href="/search">Browse bundles</Link>}
    </div>
  );
}

async function CheckoutSummary({ items }: { items: CheckoutCartItem[] | null }) {
  if (!items) return <CheckoutNotice error>This cart link is invalid. Open a fresh checkout preview from your cart.</CheckoutNotice>;
  if (!items.length) return <CheckoutNotice>Your checkout is empty.</CheckoutNotice>;

  let results: (CheckoutLine | string)[];
  try {
    results = await Promise.all(items.map(quoteLine));
  } catch {
    return <CheckoutNotice error>Unable to check the catalog right now. Refresh to try again.</CheckoutNotice>;
  }

  const unavailable = results.find((result) => typeof result === "string");
  if (unavailable) return <CheckoutNotice error>{unavailable}</CheckoutNotice>;
  const lines = results.filter((result): result is CheckoutLine => typeof result !== "string");
  const subtotal = lines.reduce((total, line) => total + line.priceInPence * line.item.bundles, 0);

  return (
    <div className="checkout-preview-summary">
      <h2>Order summary</h2>
      <ul>
        {lines.map(({ item, title, image, pieces, priceInPence }) => (
          <li key={`${item.listingId}/${item.offerId ?? ""}`}>
            <img src={image} width={64} height={64} alt="" />
            <div className="checkout-preview-line">
              <Link href={cartProductPath(item)}>{title}</Link>
              <p>{item.bundles} × {pieces}-piece {item.bundles === 1 ? "bundle" : "bundles"} · {currency.format(priceInPence / 100)} per bundle</p>
            </div>
            <strong>{currency.format(priceInPence * item.bundles / 100)}</strong>
          </li>
        ))}
      </ul>
      <div className="checkout-preview-subtotal">
        <strong>Subtotal</strong>
        <strong>{currency.format(subtotal / 100)}</strong>
      </div>
    </div>
  );
}

export default async function CheckoutPage({ searchParams }: CheckoutProps) {
  const { cart } = await searchParams;

  return (
    <section className="checkout-preview" aria-labelledby="checkout-preview-title">
      <header>
        <Link className="checkout-preview-back" href="/cart"><ArrowLeft size={16} aria-hidden="true" /> Back to cart</Link>
        <h1 id="checkout-preview-title">Checkout preview</h1>
        <p>Mock checkout for reviewing bundle prices.</p>
      </header>
      <CheckoutSummary items={parseCart(cart)} />
    </section>
  );
}
