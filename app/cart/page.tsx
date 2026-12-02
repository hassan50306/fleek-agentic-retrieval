"use client";

import Link from "next/link";
import { ArrowRight, ShoppingCart } from "lucide-react";
import { cartProductPath, checkoutCartInput, checkoutPath, maxBundlesPerLine, maxCartLines } from "../../mcp/cart-input";
import { previewCartLines, removePreviewBundle, usePreviewCart } from "../preview-cart";

export default function CartPage() {
  const selected = previewCartLines(usePreviewCart());
  const checkout = checkoutCartInput.safeParse(selected.map(({ lotId, offerId, bundles }) => ({ listingId: lotId, offerId, bundles })));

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
              <button type="button" onClick={() => removePreviewBundle(key)}>Remove</button>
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
