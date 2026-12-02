"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";
import { listings } from "../fleek-data";
import { type PreviewCart, readPreviewCart, writePreviewCart } from "../preview-cart";

export default function CartPage() {
  const [cart, setCart] = useState<PreviewCart>({});

  useEffect(() => {
    try { setCart(readPreviewCart()); }
    catch { setCart({}); }
  }, []);

  const selected = Object.entries(cart).flatMap(([key, value]) => {
    if (typeof value !== "number") return [{ key, ...value }];
    const lot = listings.find(({ id }) => id === key);
    return lot ? [{ key, lotId: lot.id, title: lot.title, image: lot.image, pieces: lot.quantity ?? Math.round(lot.price / lot.unit), bundles: value }] : [];
  });

  function remove(key: string) {
    const next = { ...cart };
    delete next[key];
    writePreviewCart(next);
    setCart(next);
  }

  return (
    <section className="preview-cart" aria-labelledby="cart-title">
      <h1 id="cart-title">Your cart</h1>
      {selected.length ? (
        <ul>{selected.map(({ key, lotId, title, image, pieces, bundles }) => (
          <li key={key}>
            <img src={image} alt="" />
            <Link href={`/products/${lotId}`}>{title}</Link>
            <span>{bundles} × {pieces}-piece {bundles === 1 ? "bundle" : "bundles"}</span>
            <button type="button" onClick={() => remove(key)}>Remove</button>
          </li>
        ))}</ul>
      ) : (
        <div className="preview-cart-empty"><ShoppingCart size={28} /><h2>Your cart is empty</h2><Link href="/search">Continue shopping</Link></div>
      )}
    </section>
  );
}
