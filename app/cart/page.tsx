"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";
import { listings } from "../fleek-data";

export default function CartPage() {
  const [cart, setCart] = useState<Record<string, number>>({});

  useEffect(() => {
    try { setCart(JSON.parse(sessionStorage.getItem("fleek-preview-cart") ?? "{}")); }
    catch { setCart({}); }
  }, []);

  const selected = listings.filter((lot) => cart[lot.id]);
  function remove(id: string) {
    const next = { ...cart };
    delete next[id];
    setCart(next);
    sessionStorage.setItem("fleek-preview-cart", JSON.stringify(next));
    window.dispatchEvent(new Event("fleek-cart-update"));
  }

  return (
    <section className="preview-cart" aria-labelledby="cart-title">
      <h1 id="cart-title">Your cart</h1>
      {selected.length ? (
        <ul>{selected.map((lot) => (
          <li key={lot.id}>
            <img src={lot.image} alt="" />
            <Link href={`/products/${lot.id}`}>{lot.title}</Link>
            <span>{cart[lot.id]} bundle{cart[lot.id] === 1 ? "" : "s"}</span>
            <button type="button" onClick={() => remove(lot.id)}>Remove</button>
          </li>
        ))}</ul>
      ) : (
        <div className="preview-cart-empty"><ShoppingCart size={28} /><h2>Your cart is empty</h2><Link href="/discover/jackets">Continue shopping</Link></div>
      )}
    </section>
  );
}
