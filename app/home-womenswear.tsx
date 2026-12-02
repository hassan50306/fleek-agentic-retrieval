"use client";

import { useEffect, useState } from "react";
import "./home-womenswear.css";

const audiences = [
  {
    name: "womenswear sellers",
    benefits: [
      ["Source from a moodboard", "Share the look and suppliers pull stock to match it."],
      ["Handpick every piece you buy", "Schedule a video handpick and pick each one yourself"],
      ["All prices include shipping", "Shipping and customs covered for most countries, so your margin's clear when you buy"],
      ["New drops every day", "Fresh stock daily, so your feed never repeats last month."],
    ],
  },
  {
    name: "streetwear sellers",
    benefits: [
      ["Ask for the brand you want", "Post “100 units, Grade A Carhartt” and suppliers compete to fill it."],
      ["Source like top vintage stores", "Buy from the suppliers the world's top vintage stores use."],
      ["Cheaper by the hundred", "The more you buy, the less you pay per piece."],
      ["Negotiate and save", "Every price is up for negotiation. Chat with suppliers to unlock lower prices."],
    ],
  },
  {
    name: "shop owners",
    benefits: [
      ["Never run out of stock", "Access 2,000+ suppliers so you are never short of options to restock the shop."],
      ["Buyer protection on every order", "Misgraded or missing stock is refunded, whatever the order size."],
      ["Sea shipping keeps costs low", "Shipping by sea reduces your price per piece but can take around 90 days for delivery"],
      ["Buy now, pay later", "Buy stock with FleekCredit to manage cash flow while you stock the shop. T&Cs apply."],
    ],
  },
  {
    name: "upcyclers",
    benefits: [
      ["Source unique styles", "Remade from reclaimed garments to stand out from the rest."],
      ["Customise your styles", "Work with our trusted suppliers, or design your own range."],
      ["Try before you scale", "Test styles in small runs to see what works before you commit."],
      ["Order it again and again", "Reorder proven styles any time. Need 500? We can make it."],
    ],
  },
  {
    name: "live sellers",
    benefits: [
      ["Volume to fill a show", "Shop secondhand, liquidation and NWT in bulk, so your next show's covered."],
      ["See it before it's on air", "Choose what pieces to buy on a video handpick with our trusted suppliers"],
      ["Buy more and save", "Unlock volumetric discounts when you buy more, keeping price per item low"],
      ["Buy with FleekCredit", "Get access to financing to buy stock upfront. T&Cs apply."],
    ],
  },
] as const;

export function FleekHomeWomenswear() {
  const [audienceIndex, setAudienceIndex] = useState(0);
  const audience = audiences[audienceIndex];

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;

    function updateRotation() {
      window.clearInterval(timer);
      if (!motion.matches) {
        timer = window.setInterval(() => {
          setAudienceIndex((current) => (current + 1) % audiences.length);
        }, 4800);
      }
    }

    updateRotation();
    motion.addEventListener("change", updateRotation);
    return () => {
      window.clearInterval(timer);
      motion.removeEventListener("change", updateRotation);
    };
  }, []);

  return (
    <section className="fleek-home-womenswear" aria-labelledby="home-womenswear-title">
      <div className="fleek-home-womenswear-inner">
        <div className="fleek-home-womenswear-copy">
          <h2 id="home-womenswear-title">
            Built for<br />
            <span className="fleek-home-womenswear-audience" key={audience.name}>{audience.name}</span>
          </h2>
          <p>2,000+ suppliers, buyer protection on every order, and credit terms if you want them for whatever you are stocking.</p>
          <a href="https://qr.io/r/QkerCz" className="fleek-home-womenswear-download">Download the app</a>
        </div>
        <ul className="fleek-home-womenswear-cards">
          {audience.benefits.map(([title, description]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
