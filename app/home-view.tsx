"use client";

import Link from "next/link";
import { useRef } from "react";
import { FleekHomeClosing } from "./home-closing";
import { FleekHomeMerchandising } from "./home-merchandising";
import { FleekHomeWomenswear } from "./home-womenswear";
import "./home-view.css";

const downloadUrl = "https://qr.io/r/QkerCz";

const publications = [
  { name: "Entrepreneur", image: "entrepreneur.webp" },
  { name: "Financial Times", image: "financial-times.webp" },
  { name: "Sourcing Journal", image: "sourcing-journal.webp" },
  { name: "TechCrunch", image: "techcrunch.svg" },
  { name: "The Times", image: "the-times.webp" },
  { name: "Vogue Business", image: "vogue-business.webp" },
];

const featured = [
  { title: "Up to 80% off", label: "Shop Cyber Week", action: "Shop sale", href: "/search?sale=1", light: true, art: true },
  { title: "UK & EU Suppliers", label: "Just launched", action: "Shop now", href: "/search?q=jackets", art: true },
  { title: "Community Picks", label: "Curated by resellers, for resellers", action: "Shop now", href: "/search?sort=rating-desc" },
  { title: "NWT & overstock", label: "Just launched", action: "Shop now", href: "/search?grades=New+With+Tags", art: true },
];

const brands = [
  { name: "Ralph Lauren", image: "ralph-lauren" },
  { name: "The North Face", image: "north-face" },
  { name: "Lululemon", image: "lululemon" },
  { name: "Carhartt", image: "carhartt" },
  { name: "True Religion", image: "true-religion" },
  { name: "Columbia", image: "columbia" },
];

const categories = [
  { name: "Y2K tops", image: "y2k-tops" },
  { name: "Puffer jackets", image: "puffer-jackets" },
  { name: "Knitwear", image: "knitwear" },
  { name: "Workwear jackets", image: "workwear-jackets" },
  { name: "Bootcut jeans", image: "bootcut-jeans" },
  { name: "Fleece jackets", image: "fleece-jackets" },
];

type BrowseTile = { name: string; image: string };

function ShopTiles({ title, items, browse }: { title: string; items: BrowseTile[]; browse?: boolean }) {
  return (
    <section className="fleek-home-shop">
      <div className="fleek-home-shop-heading">
        <h2>{title}</h2>
        {browse && <Link href="/search" prefetch={false}>Browse catalog</Link>}
      </div>
      <div className="fleek-home-shop-grid">
        {items.map(({ name, image }) => (
          <Link href={`/search?q=${encodeURIComponent(name)}`} className="fleek-home-shop-card" key={name} prefetch={false}>
            <div className="fleek-home-shop-photo">
              <img src={`/fleek/home-${image}.webp`} alt="" loading="lazy" />
              <span>Up to 80% off</span>
            </div>
            <p>{name}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Featured() {
  const carousel = useRef<HTMLDivElement>(null);

  function scroll(direction: number) {
    const track = carousel.current;
    if (!track) return;
    const card = track.firstElementChild?.getBoundingClientRect().width ?? track.clientWidth;
    track.scrollBy({ left: direction * (card + 16), behavior: "smooth" });
  }

  return (
    <section className="fleek-home-frame fleek-home-featured" aria-labelledby="home-featured-title">
      <div className="fleek-home-section-heading">
        <h2 id="home-featured-title">Featured</h2>
        <div className="fleek-home-carousel-controls">
          <button type="button" onClick={() => scroll(-1)} aria-label="Previous">‹</button>
          <button type="button" onClick={() => scroll(1)} aria-label="Next">›</button>
        </div>
      </div>
      <div className="fleek-home-featured-track" ref={carousel}>
        {featured.map((item, index) => (
          <Link
            className={`fleek-home-featured-card${item.light ? " fleek-home-featured-light" : ""}${item.art ? " fleek-home-featured-art" : ""}`}
            href={item.href}
            prefetch={false}
            key={item.title}
          >
            <img src={`/fleek/home-featured-${index + 1}.webp`} alt="" loading="lazy" />
            <div className="fleek-home-featured-copy">
              <div>
                <p className="fleek-home-featured-label">{item.label}</p>
                <p className="fleek-home-featured-title">{item.title}</p>
              </div>
              <span className="fleek-home-featured-action">{item.action}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function FleekHome() {
  return (
    <div className="fleek-home">
      <section className="fleek-home-hero" aria-labelledby="fleek-home-heading">
        <div className="fleek-home-hero-visual" aria-hidden="true">
          <img src="/fleek/home-hero.webp" alt="" fetchPriority="high" />
        </div>
        <div className="fleek-home-hero-copy">
          <h1 id="fleek-home-heading">Cyber Week <br />Sitewide Sale</h1>
          <p className="fleek-home-hero-subtitle">
            Shop Fleek&apos;s biggest sale in the app. Up to 80% off wholesale vintage from 2k+ suppliers.
          </p>
          <div className="fleek-home-qr-wrap">
            <a className="fleek-home-qr" href={downloadUrl} aria-label="Download the Fleek app">
              <img src="/fleek/home-qr.svg" alt="" width={140} height={140} />
            </a>
            <p>Scan this QR code to download the app</p>
          </div>
          <a className="fleek-home-mobile-download" href={downloadUrl}>Download the app</a>
          <div className="fleek-home-trust">
            <img src="/fleek/home-trust.webp" alt="Vinted, eBay, Depop, Whatnot" />
            <p><strong>45,000+</strong> buyers source on Fleek</p>
          </div>
        </div>
      </section>
      <section className="fleek-home-publications" aria-label="As seen in">
        <p>As seen in</p>
        <div className="fleek-home-publication-strip">
          {[0, 1, 2].flatMap((group) => publications.map(({ name, image }) => (
            <img alt={group === 0 ? name : ""} key={`${group}-${name}`} src={`/fleek/home-${image}`} />
          )))}
        </div>
      </section>
      <Featured />
      <div className="fleek-home-frame fleek-home-shopping">
        <ShopTiles title="Popular brands" items={brands} />
        <ShopTiles title="Shop by category" items={categories} browse />
      </div>
      <FleekHomeWomenswear />
      <FleekHomeMerchandising />
      <FleekHomeClosing />
    </div>
  );
}
