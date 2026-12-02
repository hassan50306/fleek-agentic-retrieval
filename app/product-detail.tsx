"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, CircleCheck, Download, Play, ShoppingCart } from "lucide-react";
import { maxBundlesPerLine, maxCartLines } from "../mcp/cart-input";
import type { CatalogLot } from "./catalog-types";
import type { FleekLot } from "./fleek-data";
import { readPreviewCart, writePreviewCart } from "./preview-cart";
import "./product-detail.css";

const addedToCart = "Added to your preview cart.";
const appDownload = "https://qr.io/r/QkerCz";
const countries = new Intl.DisplayNames("en-GB", { type: "region" });

function currency(value: number) {
  return `£${value.toLocaleString("en-GB", { maximumFractionDigits: 2, useGrouping: false })}`;
}

function Composition({ lot }: { lot: CatalogLot }) {
  if (!lot.composition.length) return null;

  return (
    <section className="pdp-composition" aria-labelledby="bundle-composition-title">
      <h2 id="bundle-composition-title">Bundle composition</h2>
      {lot.variants.length > 1 && <p>Listed for the {lot.quantity}-piece bundle.</p>}
      <ul>
        {lot.composition.map((entry, index) => (
          <li key={`${entry.category}-${entry.brand}-${index}`}>
            <strong>{entry.quantity} × {entry.brand} {entry.category.toLowerCase()}</strong>
            <span>Grade {entry.grade} · {entry.sizes.join(", ")}</span>
            <p>{entry.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ProductDetail({ lot, initialOfferId }: { lot: FleekLot | CatalogLot; initialOfferId?: string }) {
  const demo = "provenance" in lot ? lot : null;
  const original = "provenance" in lot ? null : lot;
  const category = demo?.category ?? "Jacket";
  const categoryUrl = original ? "/collections/jacket" : `/collections/${category.toLowerCase().replaceAll(" ", "-")}`;
  const photos = [...new Set([
    ...(original?.poster && !original.video ? [original.poster] : []),
    lot.image,
    ...(lot.images ?? []).filter((image) => image !== original?.poster),
  ])];
  const [activeAsset, setActiveAsset] = useState(original?.video ? "video" : photos[0]);
  const [offerId, setOfferId] = useState(() => initialOfferId ?? demo?.variants.find((variant) => variant.stock > 0)?.id ?? demo?.variants[0]?.id);
  const [cartNotice, setCartNotice] = useState("");
  const [gradeOpen, setGradeOpen] = useState(false);
  const originalUrl = original ? `https://www.joinfleek.com/products/${encodeURIComponent(lot.id)}` : "";
  const offer = demo?.variants.find((variant) => variant.id === offerId);
  const price = offer?.price ?? lot.price;
  const previousPrice = offer ? offer.was : lot.was;
  const unit = offer?.unit ?? lot.unit;
  const quantity = offer?.quantity ?? lot.quantity ?? Math.max(1, Math.round(lot.price / lot.unit));
  const discount = previousPrice ? Math.round((1 - price / previousPrice) * 100) : 0;
  const outOfStock = !!demo && (demo.status !== "active" || !offer?.stock);
  const showVideo = activeAsset === "video";
  const grade = lot.grade?.replace(/^Grade\s+/i, "");
  const gradeMix = demo && Object.entries(demo.gradeMix).filter(([, share]) => share > 0);
  const metadata: [string, string][] = demo ? [
    ["Bundle type", demo.bundleType],
    ["Sizes", demo.sizes.join(", ")],
    ["Colors", demo.colors.join(", ")],
    ["Materials", demo.materials.join(", ")],
    ["Styles", demo.styles.join(", ")],
    ["Eras", demo.eras.join(", ")],
  ].filter((entry): entry is [string, string] => !!entry[1]) : [];

  function addToCart() {
    if (outOfStock) return;

    try {
      const cart = readPreviewCart();
      const key = offer ? `${lot.id}/${offer.id}` : lot.id;
      const saved = cart[key];
      const bundles = (typeof saved === "number" ? saved : saved?.bundles ?? 0) + 1;
      if (!saved && Object.keys(cart).length >= maxCartLines) {
        setCartNotice(`Your preview cart can hold up to ${maxCartLines} different offers.`);
        return;
      }
      if (offer && bundles > offer.stock) {
        setCartNotice("You’ve added all the available bundles for this size.");
        return;
      }
      if (bundles > maxBundlesPerLine) {
        setCartNotice(`Your preview cart can hold up to ${maxBundlesPerLine} bundles per offer.`);
        return;
      }

      cart[key] = { bundles, lotId: lot.id, title: lot.title, image: lot.image, pieces: quantity };
      writePreviewCart(cart);
      setCartNotice(addedToCart);
    } catch {
      setCartNotice("Unable to save this bundle to your preview cart. Please try again.");
    }
  }

  return (
    <div className="fleek-pdp">
      <nav className="pdp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/home">Home</Link>
        <span aria-hidden="true">&gt;</span>
        <Link href={categoryUrl}>{category}</Link>
        <span aria-hidden="true">&gt;</span>
        <span aria-current="page">{lot.title}</span>
      </nav>

      <div className="pdp-columns">
        <div className={`pdp-gallery${photos.length > 1 || original?.video ? "" : " pdp-gallery-single"}`}>
          {(photos.length > 1 || original?.video) && (
            <div className="pdp-thumbnails" aria-label="Listing media">
              {original?.video && (
                <button type="button" className="pdp-thumbnail" aria-label="Show video"
                  aria-pressed={showVideo} onClick={() => setActiveAsset("video")}>
                  <img src={original.poster ?? lot.image} alt="" />
                  <span className="pdp-play"><Play size={14} fill="currentColor" /></span>
                </button>
              )}
              {photos.map((photo, index) => (
                <button type="button" className="pdp-thumbnail" key={photo}
                  aria-label={`Show photo ${index + 1}`} aria-pressed={activeAsset === photo}
                  onClick={() => setActiveAsset(photo)}>
                  <img src={photo} alt="" />
                </button>
              ))}
            </div>
          )}
          <div className="pdp-media">
            {showVideo && original?.video ? (
              <video className="pdp-video" controls muted autoPlay playsInline
                src={original.video} poster={original.poster} aria-label={`${lot.title} product video`} />
            ) : <img className="pdp-photo" src={activeAsset} alt={demo?.imageAlt ?? lot.title} />}
          </div>
        </div>

        <div className="pdp-overview">
          <h1>{lot.title}</h1>
          {demo && <p className="pdp-demo-note">Demo listing with illustrative photography</p>}
          {discount > 0 && <span className="pdp-discount">{discount}% Discount</span>}
          <div className="pdp-pricing">
            <p>
              <strong>£{unit.toFixed(2)}<span>/pc</span></strong>
              <b> ({currency(price)})</b>
              {previousPrice !== undefined && <del>{currency(previousPrice)}</del>}
            </p>
            <span className="pdp-shipping">{demo && !demo.shippingIncluded ? "Shipping extra" : "Shipping Inc."}</span>
          </div>

          {original && (
            <div className="pdp-app-offer">
              <span className="pdp-download-icon"><Download size={22} aria-hidden="true" /></span>
              <div>
                <strong>Save £20 on your first app order</strong>
                <p>Download now and use code APPFIRSTORDER.</p>
              </div>
              <a href={appDownload} target="_blank" rel="noreferrer">Download the app</a>
            </div>
          )}

          {demo && demo.variants.length > 1 ? (
            <div className="pdp-quantity pdp-demo-quantity">
              <label htmlFor="bundle-quantity">Bundle size</label>
              <select id="bundle-quantity" value={offerId} onChange={(event) => {
                setOfferId(event.target.value);
                setCartNotice("");
              }}>
                {demo.variants.map((variant) => (
                  <option key={variant.id} value={variant.id} disabled={!variant.stock}>
                    {variant.quantity} pieces{variant.stock ? "" : " (sold out)"}
                  </option>
                ))}
              </select>
              {!outOfStock && <span aria-live="polite">{offer?.stock} available</span>}
            </div>
          ) : (
            <div className={`pdp-quantity${demo ? " pdp-demo-quantity" : ""}`}>
              <span>Quantity:</span><b>{quantity} pcs</b>
              {demo && !outOfStock && <span>{offer?.stock} available</span>}
            </div>
          )}

          <button className="pdp-cart-button" type="button" disabled={outOfStock} onClick={addToCart}>
            <ShoppingCart size={21} aria-hidden="true" /> {outOfStock ? "Sold out" : demo ? "Add to preview cart" : "Add to cart"}
          </button>
          <p className="pdp-cart-notice" role="status">{cartNotice}</p>
          {cartNotice === addedToCart && <Link className="pdp-cart-view" href="/cart">View cart</Link>}

          <dl className="pdp-facts">
            {lot.department && <div><dt>Department</dt><dd>{lot.department}</dd></div>}
            <div><dt>Category</dt><dd><Link href={categoryUrl}>{category}</Link></dd></div>
            {!!lot.brands?.length && <div><dt>Brands</dt><dd>{lot.brands.join(", ")}</dd></div>}
            {grade && (
              <div>
                <dt>Grade</dt>
                <dd>
                  <button type="button" aria-expanded={gradeOpen} aria-controls="pdp-grade-guideline"
                    aria-label={`Grade ${grade} — view condition guideline`}
                    onClick={() => setGradeOpen((value) => !value)}>
                    Grade {grade} <CircleCheck size={16} aria-hidden="true" />
                  </button>
                </dd>
              </div>
            )}
            {metadata.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
          {gradeOpen && (
            <p className="pdp-guide" id="pdp-grade-guideline">
              {demo?.condition ?? "Secondhand condition can vary. Check the seller’s description and photos for the grade and expected wear."}
              {gradeMix && gradeMix.length > 1 && ` Grade mix: ${gradeMix.map(([name, share]) => `${share}% ${name}`).join(", ")}.`}
            </p>
          )}

          {original && (
            <div className="pdp-product-actions">
              <a href={originalUrl} target="_blank" rel="noreferrer">MAKE AN OFFER</a>
              <a href={originalUrl} target="_blank" rel="noreferrer">MESSAGE THE SELLER</a>
            </div>
          )}

          <div className="pdp-description">
            {original?.bundleType === "Representative" && <p><strong>The images and videos are representative.</strong> The products that will be delivered will be similar but not the same.</p>}
            {demo?.bundleType === "Representative" && <p><strong>Representative bundle.</strong> Pieces follow the described mix, with variation between individual garments.</p>}
            {demo?.bundleType === "Handpick" && <p><strong>Handpick bundle.</strong> Each piece would be confirmed with the supplier before ordering.</p>}
            {grade && <p>Grade: {grade}</p>}
            <p>Category: {demo ? demo.categories.join(", ") : category}</p>
            {lot.size && <p>Size: {lot.size}</p>}
            {!!demo?.brands.length && <p>Brands in the bundle: {demo.brands.join(", ")}.</p>}
            {lot.description && <p>{lot.description}</p>}
          </div>
          {demo && <Composition lot={demo} />}
          {demo ? (
            <div className="pdp-supplier">
              <span><strong>{demo.supplier}</strong><small>★ {demo.rating.toFixed(1)} / 5 · Demo supplier</small></span>
            </div>
          ) : original?.supplier && (
            <a className="pdp-supplier" href={originalUrl} target="_blank" rel="noreferrer">
              {original.supplierImage && <img src={original.supplierImage} alt="" />}
              <span><strong>{original.supplier}</strong>{original.rating && <small>★ {original.rating} / 5</small>}</span>
            </a>
          )}
          <div className="pdp-disclosures">
            {(demo ? [
              { label: "Shipping destinations", icon: "package", content: demo.shipTo.map((country) => countries.of(country) ?? country).join(", ") },
            ] : [
              { label: "Shipping & Customs", icon: "package", content: "Delivery details depend on your destination. See the original listing for the current shipping details." },
              { label: "Fleek buyer protection", icon: "shield", content: "Fleek describes buyer protection and its terms on the original listing." },
              { label: "Fleek Credit", icon: "wallet", content: "See the original listing for current credit eligibility and terms." },
            ]).map(({ label, icon, content }) => (
              <details key={label}>
                <summary><img src={`/fleek/pdp-${icon}.webp`} width={19} height={19} alt="" />{label}<ChevronDown className="pdp-disclosure-chevron" size={17} aria-hidden="true" /></summary>
                <p>{content}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
