"use client";

import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import type { BundleCard } from "../../mcp/catalog";

const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
const twoCardMinWidth = 480;

function BundleResult({ bundle, visible, onOpen }: { bundle: BundleCard; visible: boolean; onOpen: () => void }) {
  const path = `/products/${encodeURIComponent(bundle.listingId)}?offer=${encodeURIComponent(bundle.offerId)}`;

  return (
    <li className="fleek-assistant-bundle" inert={!visible}>
      {bundle.image.startsWith("/catalog/") && (
        <img
          className="fleek-assistant-bundle-image"
          src={bundle.image}
          alt={bundle.imageAlt}
          width={320}
          height={240}
          decoding="async"
        />
      )}
      <div className="fleek-assistant-bundle-info">
        <p className="fleek-assistant-bundle-title">{bundle.title}</p>
        <p className="fleek-assistant-bundle-facts">{bundle.quantity} pieces · Grade {bundle.grade} · {bundle.bundleType}</p>
        <p className="fleek-assistant-bundle-pricing">
          <strong>{money.format(bundle.totalPrice)}</strong> · {money.format(bundle.unitPrice)} per piece
        </p>
        <p className="fleek-assistant-bundle-facts">
          {bundle.stock === 1 ? "1 bundle available" : `${bundle.stock} bundles available`}
          {bundle.shippingIncluded ? " · Shipping included" : ""}
        </p>
        <Link
          href={path}
          className="fleek-assistant-bundle-link"
          aria-label={`View ${bundle.title}, ${bundle.quantity} pieces`}
          onNavigate={onOpen}
        >
          View bundle
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </li>
  );
}

export function BundleCarousel({ bundles, onOpen }: { bundles: BundleCard[]; onOpen: () => void }) {
  const trackId = useId();
  const container = useRef<HTMLElement>(null);
  const [pageSize, setPageSize] = useState(1);
  const [index, setIndex] = useState(0);
  const lastIndex = Math.max(0, bundles.length - pageSize);
  const first = Math.min(index, lastIndex);
  const visibleCount = Math.min(bundles.length, pageSize);
  const trackStyle = { "--ask-bundle-index": -first } as CSSProperties;

  useEffect(() => {
    if (!container.current) return;
    const observer = new ResizeObserver(([entry]) => {
      setPageSize(entry.contentRect.width >= twoCardMinWidth ? 2 : 1);
    });
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  function move(direction: -1 | 1) {
    setIndex((current) => {
      const next = Math.min(current, lastIndex) + direction;
      return Math.max(0, Math.min(lastIndex, next));
    });
  }

  function handleArrowKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    move(event.key === "ArrowLeft" ? -1 : 1);
  }

  return (
    <section
      ref={container}
      className="fleek-assistant-bundle-carousel"
      data-columns={visibleCount}
      data-single={bundles.length === 1}
      aria-label="Matching bundles"
      aria-roledescription="carousel"
    >
      {lastIndex > 0 && (
        <button
          className="fleek-assistant-bundle-nav fleek-assistant-bundle-prev"
          type="button"
          aria-label="Previous bundle"
          aria-controls={trackId}
          aria-disabled={first === 0}
          onClick={() => move(-1)}
          onKeyDown={handleArrowKey}
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
      )}
      <div className="fleek-assistant-bundle-window">
        <ul id={trackId} className="fleek-assistant-bundles" style={trackStyle}>
          {bundles.map((bundle, position) => (
            <BundleResult key={bundle.offerId} bundle={bundle} visible={position >= first && position < first + visibleCount} onOpen={onOpen} />
          ))}
        </ul>
      </div>
      {lastIndex > 0 && (
        <>
          <button
            className="fleek-assistant-bundle-nav fleek-assistant-bundle-next"
            type="button"
            aria-label="Next bundle"
            aria-controls={trackId}
            aria-disabled={first === lastIndex}
            onClick={() => move(1)}
            onKeyDown={handleArrowKey}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
          <span className="fleek-assistant-offscreen" role="status">
            Showing {first + 1}{visibleCount > 1 ? ` through ${first + visibleCount}` : ""} of {bundles.length}
          </span>
        </>
      )}
    </section>
  );
}
