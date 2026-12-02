"use client";

import Link from "next/link";
import { ArrowRight, ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";
import { cartProductPath, checkoutCartInput, checkoutPath, maxBundlesPerLine, maxCartLines } from "../../mcp/cart-input";
import { listings } from "../fleek-data";
import { type PreviewCart, readPreviewCart, writePreviewCart } from "../preview-cart";

export default function CartPage() {
  const [cart, setCart] = useState<PreviewCart>({});

  useEffect(() => {
    function updateCart() {
      try { setCart(readPreviewCart()); }
      catch { setCart({}); }
    }
    updateCart();
    window.addEventListener("fleek-cart-update", updateCart);
    return () => window.removeEventListener("fleek-cart-update", updateCart);
  }, []);

  const selected = Object.entries(cart).flatMap(([key, value]) => {
    if (typeof value !== "number") {
      const prefix = `${value.lotId}/`;
      const offerId = key.startsWith(prefix) ? key.slice(prefix.length) : undefined;
      return [{ key, ...value, offerId }];
    }
    const lot = listings.find(({ id }) => id === key);
    return lot ? [{
      key, lotId: lot.id, title: lot.title, image: lot.image,
      pieces: lot.quantity ?? Math.round(lot.price / lot.unit), bundles: value, offerId: undefined,
    }] : [];
  });

  const checkout = checkoutCartInput.safeParse(selected.map(({ lotId, offerId, bundles }) => ({ listingId: lotId, offerId, bundles })));

  function remove(key: string) {
    const next = readPreviewCart();
    delete next[key];
    writePreviewCart(next);
  }

  return (
    <section className="preview-cart" aria-labelledby="cart-title">
      <h1 id="cart-title">Your cart</h1>
      {selected.length ? (
        <>
          <ul>{selected.map(({ key, lotId, offerId, title, image, pieces, bundles }) => (
            <li key={key}>
              <img src={image} alt="" />
              <Link href={cartProductPath({ listingId: lotId, offerId })}>{title}</Link>
              <span>{bundles} × {pieces}-piece {bundles === 1 ? "bundle" : "bundles"}</span>
              <button type="button" onClick={() => remove(key)}>Remove</button>
            </li>
          ))}</ul>
          <div className="preview-cart-actions">
            {checkout.success ? (
              <Link className="preview-cart-checkout-link" href={checkoutPath(checkout.data)}>
                Preview checkout <ArrowRight size={17} aria-hidden="true" />
              </Link>
            ) : (
              <p>Check the items in your cart. Checkout preview supports up to {maxCartLines} offers and {maxBundlesPerLine} bundles per offer.</p>
            )}
          </div>
        </>
      ) : (
        <div className="preview-cart-empty"><ShoppingCart size={28} /><h2>Your cart is empty</h2><Link href="/search">Continue shopping</Link></div>
      )}
    </section>
  );
}
