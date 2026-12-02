"use client";

import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Link from "next/link";
import "./cart-panel.css";

export type CartPanelLine = {
  key: string;
  title: string;
  image: string;
  pieces: number;
  bundles: number;
  price?: number;
  maxBundles: number;
};

type CartPanelProps = {
  lines: CartPanelLine[];
  checkoutHref?: string;
  onChangeQuantity: (key: string, change: -1 | 1) => void;
  onRemove: (key: string) => void;
  onCheckout?: () => void;
};

const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

export function CartPanel({ lines, checkoutHref, onChangeQuantity, onRemove, onCheckout }: CartPanelProps) {
  const items = lines.map((line) => ({
    ...line,
    totalInPence: typeof line.price === "number" && Number.isFinite(line.price) && line.price >= 0
      ? Math.round(line.price * 100) * line.bundles
      : undefined,
  }));
  const subtotal = items.every(({ totalInPence }) => totalInPence !== undefined)
    ? items.reduce((total, item) => total + (item.totalInPence ?? 0), 0)
    : undefined;

  return (
    <section className="fleek-assistant-cart" aria-label="Preview cart">
      <h2>Your cart</h2>
      {items.length ? (
        <>
          <ul className="fleek-assistant-cart-items">
            {items.map(({ key, title, image, pieces, bundles, maxBundles, totalInPence }) => (
              <li key={key}>
                {/^\/(?:catalog|fleek)\//.test(image) ? (
                  <img className="fleek-assistant-cart-photo" src={image} alt="" width={54} height={54} />
                ) : (
                  <span className="fleek-assistant-cart-photo" aria-hidden="true" />
                )}
                <div className="fleek-assistant-cart-details">
                  <p className="fleek-assistant-cart-title">{title}</p>
                  <p className="fleek-assistant-cart-count">{bundles} × {pieces}-piece {bundles === 1 ? "bundle" : "bundles"}</p>
                  {totalInPence !== undefined && <p className="fleek-assistant-cart-price">{money.format(totalInPence / 100)}</p>}
                  <div className="fleek-assistant-cart-quantity">
                    <button type="button" aria-label={`Decrease quantity of ${title}, ${pieces} pieces`} disabled={bundles <= 1} onClick={() => onChangeQuantity(key, -1)}>
                      <Minus size={16} aria-hidden="true" />
                    </button>
                    <span aria-live="polite">{bundles}</span>
                    <button type="button" aria-label={`Increase quantity of ${title}, ${pieces} pieces`} disabled={bundles >= maxBundles} onClick={() => onChangeQuantity(key, 1)}>
                      <Plus size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <button type="button" className="fleek-assistant-cart-remove" aria-label={`Remove ${title}, ${pieces} pieces`} onClick={() => onRemove(key)}>
                  <Trash2 size={17} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          {(subtotal !== undefined || checkoutHref) && (
            <div className="fleek-assistant-cart-footer">
              {subtotal !== undefined && (
                <dl className="fleek-assistant-cart-subtotal">
                  <dt>Subtotal</dt>
                  <dd>{money.format(subtotal / 100)}</dd>
                </dl>
              )}
              {checkoutHref && (
                <>
                  <Link href={checkoutHref} prefetch={false} className="fleek-assistant-cart-checkout" onNavigate={onCheckout}>
                    Checkout <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <p className="fleek-assistant-cart-checkout-note">Mock checkout</p>
                </>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="fleek-assistant-cart-empty">
          <ShoppingBag size={25} aria-hidden="true" />
          <p>Your cart is empty.</p>
        </div>
      )}
    </section>
  );
}
