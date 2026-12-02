"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { readPreviewCart } from "./preview-cart";

const base = "https://www.joinfleek.com";
const appDownload = "https://qr.io/r/QkerCz";
const categories = ["Jackets", "T-shirts", "Tops", "Sweatshirts", "Knitwear", "Jeans", "Trousers", "Dresses", "Skirts", "Bags", "Caps"];
const brands = ["Ralph Lauren", "The North Face", "Lululemon", "Carhartt", "True Religion", "Columbia", "Nike", "Tommy Hilfiger"];
const regions = ["GB £", "EUR €", "USA $", "Others"];

export function FleekHeader() {
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState<"Categories" | "Brands" | "Language" | "Region" | "Mobile" | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const router = useRouter();

  useEffect(() => {
    function updateCount() {
      try {
        setCartCount(Object.values(readPreviewCart()).reduce<number>((count, line) => count + (typeof line === "number" ? line : line.bundles), 0));
      } catch {
        setCartCount(0);
      }
    }
    updateCount();
    window.addEventListener("fleek-cart-update", updateCount);
    return () => window.removeEventListener("fleek-cart-update", updateCount);
  }, []);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = query.trim();
    if (!term) return;
    router.push(`/search?q=${encodeURIComponent(term)}`);
    setQuery("");
    setMenu(null);
  }

  function toggleMenu(next: typeof menu) {
    setMenu(menu === next ? null : next);
  }

  const icon = (asset: string, className = "") => <img className={className} src={`/fleek/${asset}`} alt="" />;

  return (
    <header className="market-header" onKeyDown={(event) => { if (event.key === "Escape") setMenu(null); }}>
      <div className="market-promo">
        <span className="promo-desktop"><strong>Enjoy £20 off.</strong> Use code <strong>"APPFIRSTORDER"</strong> on our mobile app.</span>
        <strong className="promo-mobile">Enjoy £20 off on our mobile app.</strong>
        <a href={appDownload}>{icon("apple.svg")}{icon("android.svg")}<strong>Download app</strong></a>
      </div>
      <div className="market-nav">
        <button type="button" className="icon-button mobile-menu" aria-label={menu === "Mobile" ? "Close menu" : "Open menu"} aria-expanded={menu === "Mobile"} onClick={() => toggleMenu("Mobile")}>
          {menu === "Mobile" ? <X size={23} /> : <Menu size={24} />}
        </button>
        <Link className="market-logo" href="/home" aria-label="Fleek home" onClick={() => setMenu(null)}>
          <img src="/fleek/logo.webp" width={118} height={42} alt="Fleek" />
        </Link>
        <nav className="market-links" aria-label="Marketplace">
          <button type="button" aria-expanded={menu === "Categories"} onClick={() => toggleMenu("Categories")}>{icon("categories.png")}Categories</button>
          <button type="button" aria-expanded={menu === "Brands"} onClick={() => toggleMenu("Brands")}>{icon("brands.png")}Brands</button>
          <a href={`${base}/vendors`}>{icon("suppliers.svg")}Suppliers</a>
        </nav>
        <form className="market-search" role="search" onSubmit={submitSearch}>
          <button type="submit" className="icon-button" aria-label="Search">
            {icon("search.svg")}
          </button>
          <input aria-label="Search catalog" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder='Search for "Carhartt"' />
        </form>
        <div className="market-actions">
          <a className="icon-button" href={`${base}/chat`} aria-label="Go to chat">{icon("send.svg")}</a>
          <button className="locale-link language-trigger" type="button" aria-expanded={menu === "Language"} onClick={() => toggleMenu("Language")}>EN <ChevronDown size={14} /></button>
          <button className="locale-link region-trigger" type="button" aria-expanded={menu === "Region"} onClick={() => toggleMenu("Region")}>Others <ChevronDown size={13} /></button>
          <Link className="icon-button cart-link" href="/cart" aria-label={`Cart${cartCount ? `, ${cartCount} ${cartCount === 1 ? "item" : "items"}` : ""}`}>{icon("cart.svg")}{cartCount > 0 && <span>{cartCount}</span>}</Link>
          <a className="nav-signup" href={`${base}/home`}>Sign Up</a>
          <a className="nav-login" href={`${base}/home`}>Login</a>
        </div>
      </div>
      {menu && (
        <nav className={`market-menu market-menu-${menu.toLowerCase()}`} aria-label={menu}>
          {menu === "Mobile" && <strong>Categories</strong>}
          {(menu === "Categories" || menu === "Mobile") && <Link href="/search" onClick={() => setMenu(null)}>Browse all bundles</Link>}
          {(menu === "Categories" || menu === "Mobile") && categories.map((name) => (
            <Link href={name === "Jackets" ? "/discover/jackets" : `/search?q=${encodeURIComponent(name)}`} key={name} onClick={() => setMenu(null)}>{name}</Link>
          ))}
          {menu === "Brands" && brands.map((name) => (
            <Link href={`/search?q=${encodeURIComponent(name)}`} key={name} onClick={() => setMenu(null)}>{name}</Link>
          ))}
          {menu === "Mobile" && <a href={`${base}/vendors`}>Suppliers</a>}
          {menu === "Language" && ["English", "Français", "Deutsch", "Español"].map((name, index) => (
            <a href={`${base}/${["en", "fr", "de", "es"][index]}/home`} key={name}>{name}</a>
          ))}
          {menu === "Region" && regions.map((name) => <a href={`${base}/home`} key={name}>{name}</a>)}
        </nav>
      )}
    </header>
  );
}

const footerGroups = [
  ["Platform", [["Sell on Fleek", "https://fleek-vendor.app.link/3JiH7nUYWIb"], ["How it works", `${base}/pages/how-it-works`], ["Download the mobile app", appDownload]]],
  ["Information", [["FAQ", "https://support.joinfleek.com/hc/en-us"], ["Blog", `${base}/blog`], ["Support", "https://support.joinfleek.com/hc/en-us/requests/new"]]],
  ["Company", [["About us", `${base}/pages/team`], ["Careers", `${base}/careers`], ["Partner Program", "https://os.joinfleek.com/influencer-portal/partner-program"]]],
  ["Resources", [["New Reseller", `${base}/resources/new-reseller`], ["Full-Time Reseller", `${base}/resources/full-time-reseller`], ["Business", `${base}/resources/business`]]],
] as const;

const footerSocials = [
  ["Instagram", "https://www.instagram.com/joinfleek", "instagram.webp"],
  ["Facebook", "https://www.facebook.com/joinfleek", "facebook.webp"],
  ["TikTok", "https://www.tiktok.com/@joinfleek", "tiktok.webp"],
  ["LinkedIn", "https://www.linkedin.com/company/joinfleek", "linkedin.svg"],
] as const;

export function FleekFooter() {
  return (
    <footer className="market-footer">
      <div className="footer-columns">
        {footerGroups.map(([title, links]) => (
          <section key={title}><h2>{title}</h2>{links.map(([text, href]) => <a key={text} href={href}>{text}</a>)}</section>
        ))}
      </div>
      <div className="footer-bottom">
        <div className="footer-identity">
          <Link className="footer-logo" href="/home" aria-label="Fleek home">
            <img src="/fleek/footer-logo.webp" width={122} height={35} alt="Fleek" />
          </Link>
          <nav className="footer-legal" aria-label="Legal">
            <a href={`${base}/pages/terms`}>Terms</a>
            <a href={`${base}/pages/privacy`}>Privacy</a>
            <a href={`${base}/cookie-policy`}>Cookie policy</a>
          </nav>
        </div>
        <nav className="footer-socials" aria-label="Social media">
          {footerSocials.map(([name, href, asset]) => (
            <a href={href} key={name} aria-label={name}>
              <img src={`/fleek/home-footer-${asset}`} width={35} height={35} alt="" />
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
