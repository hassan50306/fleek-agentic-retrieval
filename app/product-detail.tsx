"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, CircleCheck, Download, Play, ShoppingCart } from "lucide-react";
import type { FleekLot } from "./fleek-data";
import "./product-detail.css";

const appDownload = "https://qr.io/r/QkerCz";
const cartKey = "fleek-preview-cart";

function currency(value: number) {
  return `£${value.toLocaleString("en-GB", { maximumFractionDigits: 2, useGrouping: false })}`;
}

export function ProductDetail({ lot }: { lot: FleekLot }) {
  const photos = [...new Set([
    ...(lot.poster && !lot.video ? [lot.poster] : []),
    lot.image,
    ...(lot.images ?? []).filter((image) => image !== lot.poster),
  ])];
  const [activeAsset, setActiveAsset] = useState(lot.video ? "video" : photos[0]);
  const [cartNotice, setCartNotice] = useState("");
  const [gradeOpen, setGradeOpen] = useState(false);
  const original = `https://www.joinfleek.com/products/${encodeURIComponent(lot.id)}`;
  const discount = lot.discount ?? (lot.was ? Math.round((1 - lot.price / lot.was) * 100) : 0);
  const quantity = lot.quantity ?? Math.max(1, Math.round(lot.price / lot.unit));
  const showVideo = activeAsset === "video";
  const grade = lot.grade?.replace(/^Grade\s+/i, "");

  function addToCart() {
    try {
      const saved: unknown = JSON.parse(sessionStorage.getItem(cartKey) ?? "{}");
      const cart = saved && typeof saved === "object" && !Array.isArray(saved)
        ? saved as Record<string, number>
        : {};
      sessionStorage.setItem(cartKey, JSON.stringify({ ...cart, [lot.id]: (Number(cart[lot.id]) || 0) + 1 }));
      window.dispatchEvent(new Event("fleek-cart-update"));
      setCartNotice("Added to your preview cart.");
    } catch {
      setCartNotice("Unable to save this bundle to your preview cart. Please try again.");
    }
  }

  return (
    <div className="fleek-pdp">
      <nav className="pdp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/home">Home</Link>
        <span aria-hidden="true">&gt;</span>
        <Link href="/collections/jacket">Jacket</Link>
        <span aria-hidden="true">&gt;</span>
        <span aria-current="page">{lot.title}</span>
      </nav>

      <div className="pdp-columns">
        <div className="pdp-gallery">
          <div className="pdp-thumbnails" aria-label="Listing media">
            {lot.video && (
              <button type="button" className="pdp-thumbnail" aria-label="Show video"
                aria-pressed={showVideo} onClick={() => setActiveAsset("video")}>
                <img src={lot.poster ?? lot.image} alt="" />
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
          <div className="pdp-media">
            {showVideo ? (
              <video className="pdp-video" controls muted autoPlay playsInline
                src={lot.video} poster={lot.poster ?? lot.image} aria-label={`${lot.title} product video`} />
            ) : <img className="pdp-photo" src={activeAsset} alt={lot.title} />}
          </div>
        </div>

        <div className="pdp-overview">
          <h1>{lot.title}</h1>
          {discount > 0 && <span className="pdp-discount">{discount}% Discount</span>}
          <div className="pdp-pricing">
            <p>
              <strong>£{lot.unit.toFixed(2)}<span>/pc</span></strong>
              <b> ({currency(lot.price)})</b>
              {lot.was && <del>{currency(lot.was)}</del>}
            </p>
            <span className="pdp-shipping">Shipping Inc.</span>
          </div>

          <div className="pdp-app-offer">
            <span className="pdp-download-icon"><Download size={22} aria-hidden="true" /></span>
            <div>
              <strong>Save £20 on your first app order</strong>
              <p>Download now and use code APPFIRSTORDER.</p>
            </div>
            <a href={appDownload} target="_blank" rel="noreferrer">Download the app</a>
          </div>

          <div className="pdp-quantity"><span>Quantity:</span><b>{quantity}pcs</b></div>
          <button className="pdp-cart-button" type="button" onClick={addToCart}>
            <ShoppingCart size={21} aria-hidden="true" /> Add to cart
          </button>
          <p className="pdp-cart-notice" role="status">{cartNotice}</p>

          <dl className="pdp-facts">
            {lot.department && <div><dt>Department</dt><dd>{lot.department}</dd></div>}
            <div><dt>Category</dt><dd><Link href="/collections/jacket">Jacket</Link></dd></div>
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
          </dl>
          {gradeOpen && <p className="pdp-guide" id="pdp-grade-guideline">Secondhand condition can vary. Check the seller’s description and photos for the grade and expected wear.</p>}

          <div className="pdp-product-actions">
            <a href={original} target="_blank" rel="noreferrer">MAKE AN OFFER</a>
            <a href={original} target="_blank" rel="noreferrer">MESSAGE THE SELLER</a>
          </div>

          <div className="pdp-description">
            {lot.bundleType === "Representative" && <p><strong>The images and videos are representative.</strong> The products that will be delivered will be similar but not the same.</p>}
            {grade && <p>Grade: {grade}</p>}
            <p>Category: Jacket</p>
            {lot.size && <p>Size: {lot.size}</p>}
            {lot.description && <p>{lot.description}</p>}
          </div>
          {lot.supplier && (
            <a className="pdp-supplier" href={original} target="_blank" rel="noreferrer">
              {lot.supplierImage && <img src={lot.supplierImage} alt="" />}
              <span><strong>{lot.supplier}</strong>{lot.rating && <small>★ {lot.rating} / 5</small>}</span>
            </a>
          )}
          <div className="pdp-disclosures">
            {[
              { label: "Shipping & Customs", icon: "package", content: "Delivery details depend on your destination. See the original listing for the current shipping details." },
              { label: "Fleek buyer protection", icon: "shield", content: "Fleek describes buyer protection and its terms on the original listing." },
              { label: "Fleek Credit", icon: "wallet", content: "See the original listing for current credit eligibility and terms." },
            ].map(({ label, icon, content }) => (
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
