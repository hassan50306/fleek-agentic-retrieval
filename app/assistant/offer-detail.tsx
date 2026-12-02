"use client";

import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useState, type ReactNode } from "react";
import { cartProductPath } from "../../mcp/cart-input";
import type { BundleCard } from "../../mcp/catalog";
import type { OfferDetailData } from "./offer-detail-data";
import "./offer-detail.css";

type OfferDetailProps = {
  bundle: BundleCard;
  onAdd: (bundle: BundleCard) => void;
  onNavigate?: () => void;
};

type DetailsState =
  | { status: "loading" }
  | { status: "ready"; data: OfferDetailData }
  | { status: "error"; message: string; retryable: boolean };

const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
const countries = new Intl.DisplayNames("en-GB", { type: "region" });

function catalogPhoto(path: string) {
  const relative = path.startsWith("catalog/") ? `/${path}` : path;
  return /^\/catalog\/[a-z0-9][a-z0-9._-]*\.(?:webp|png|jpe?g|avif)$/i.test(relative) ? relative : undefined;
}

function gradeLabel(grade: BundleCard["grade"]) {
  return grade.startsWith("New ") ? grade : `Grade ${grade}`;
}

function OfferDisclosure({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="fleek-offer-detail-disclosure">
      <summary>{title} <ChevronDown size={17} aria-hidden="true" /></summary>
      <div className="fleek-offer-detail-disclosure-body">{children}</div>
    </details>
  );
}

export function OfferDetail(props: OfferDetailProps) {
  return <OfferDetailContent key={`${props.bundle.listingId}/${props.bundle.offerId}`} {...props} />;
}

function OfferDetailContent({ bundle, onAdd, onNavigate }: OfferDetailProps) {
  const headingId = useId();
  const sizeId = useId();
  const [attempt, setAttempt] = useState(0);
  const [details, setDetails] = useState<DetailsState>({ status: "loading" });
  const [offerId, setOfferId] = useState(bundle.offerId);
  const [photoIndex, setPhotoIndex] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const query = new URLSearchParams({ listingId: bundle.listingId });
        const response = await fetch(`/api/assistant/offer?${query}`, { signal: controller.signal, cache: "no-store" });
        if (response.status === 404) {
          if (!controller.signal.aborted) {
            setDetails({ status: "error", message: "This listing is no longer available.", retryable: false });
          }
          return;
        }
        if (!response.ok) throw new Error("Bundle details request failed");
        const data: OfferDetailData = await response.json();
        if (data.id !== bundle.listingId || !Array.isArray(data.variants)) throw new Error("Bundle details did not match the listing");
        if (!controller.signal.aborted) setDetails({ status: "ready", data });
      } catch {
        if (!controller.signal.aborted) {
          setDetails({ status: "error", message: "Bundle details are unavailable. Try again.", retryable: true });
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [attempt, bundle.listingId]);

  const data = details.status === "ready" ? details.data : undefined;
  const offer = data?.variants.find(({ id }) => id === offerId);
  const available = data?.status === "active" && offer !== undefined && offer.stock > 0;
  const title = data?.title ?? bundle.title;
  const imageAlt = data?.imageAlt ?? bundle.imageAlt;
  const images = [...new Set((data ? [data.image, ...data.images] : [bundle.image]).map(catalogPhoto).filter(Boolean))];
  const activePhoto = Math.min(photoIndex, Math.max(0, images.length - 1));
  const photo = images[activePhoto] ?? catalogPhoto(bundle.image);
  const bundleType = data?.bundleType ?? bundle.bundleType;
  const photoNote = bundleType === "Exact" ? "Illustrative photo for this demo" : "Illustrative photo for this bundle type";
  const displayOffer = offer ?? (data ? undefined : { unit: bundle.unitPrice, price: bundle.totalPrice, quantity: bundle.quantity });
  const shippingIncluded = data?.shippingIncluded ?? bundle.shippingIncluded;
  const shippingNote = shippingIncluded ? "Shipping included" : "Shipping charged separately";
  const variants = data?.variants ?? [];
  const facts = data ? [
    ["Category", data.categories.join(", ") || data.category],
    ["Department", data.department],
    ["Brands", data.brands.join(", ")],
    ["Sizes", data.sizes.join(", ") || data.size],
    ["Materials", data.materials.join(", ")],
    ["Colours", data.colors.join(", ")],
    ["Bundle type", bundleType],
  ].filter(([, value]) => value) : [];
  const mix = data ? Object.entries(data.gradeMix).filter(([, share]) => share > 0) : [];
  const composition = data && offer?.quantity === data.quantity &&
    data.composition.reduce((total, line) => total + line.quantity, 0) === offer.quantity ? data.composition : [];
  const aboutHeading = data && offer && offer.quantity !== data.quantity
    ? `Listing description for the ${data.quantity}-piece bundle`
    : "About this bundle";

  function addSelectedOffer() {
    if (!data || !offer || !available) return;
    onAdd({
      ...bundle,
      listingId: data.id,
      offerId: offer.id,
      title: data.title,
      image: catalogPhoto(data.image) ?? bundle.image,
      imageAlt: data.imageAlt,
      grade: data.grade,
      bundleType: data.bundleType,
      quantity: offer.quantity,
      unitPrice: offer.unit,
      totalPrice: offer.price,
      stock: offer.stock,
      shippingIncluded: data.shippingIncluded,
      supplier: data.supplier,
    });
  }

  function reload() {
    setDetails({ status: "loading" });
    setAttempt((current) => current + 1);
  }

  return (
    <article className="fleek-offer-detail" aria-labelledby={headingId}>
      <div className="fleek-offer-detail-overview">
        {photo && (
          <figure className="fleek-offer-detail-gallery">
            <img src={photo} alt={imageAlt} width={360} height={400} />
            {images.length > 1 && (
              <div className="fleek-offer-detail-gallery-controls" role="group" aria-label="Bundle photos">
                <button type="button" aria-label="Previous photo" disabled={activePhoto === 0} onClick={() => setPhotoIndex(activePhoto - 1)}>
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <span aria-live="polite">{activePhoto + 1} / {images.length}</span>
                <button type="button" aria-label="Next photo" disabled={activePhoto === images.length - 1} onClick={() => setPhotoIndex(activePhoto + 1)}>
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>
            )}
            <figcaption>{photoNote}</figcaption>
          </figure>
        )}
        <div className="fleek-offer-detail-buy">
          <div>
            <h2 id={headingId}>{title}</h2>
            <p className="fleek-offer-detail-meta">
              {gradeLabel(data?.grade ?? bundle.grade)}{(data?.supplier || bundle.supplier) && ` · ${data?.supplier || bundle.supplier}`}
            </p>
          </div>
          {displayOffer && (
            <div className="fleek-offer-detail-price">
              <p><strong>{money.format(displayOffer.unit)}</strong> per piece</p>
              <p>{money.format(displayOffer.price)} per bundle</p>
            </div>
          )}
          {variants.length > 1 || (variants.length > 0 && !offer) ? (
            <div className="fleek-offer-detail-size">
              <label htmlFor={sizeId}>Bundle size</label>
              <select id={sizeId} value={offer?.id ?? ""} onChange={(event) => setOfferId(event.target.value)}>
                {!offer && <option value="" disabled>Choose a size</option>}
                {variants.map((variant) => (
                  <option key={variant.id} value={variant.id} disabled={variant.stock === 0 || data?.status !== "active"}>
                    {variant.quantity} pieces{variant.stock === 0 ? " (sold out)" : ""}
                  </option>
                ))}
              </select>
            </div>
          ) : displayOffer && <p>{displayOffer.quantity} pieces per bundle</p>}
          <p className="fleek-offer-detail-meta" role="status">
            {details.status === "loading" && "Checking current availability…"}
            {data && available && offer && `${offer.stock} ${offer.stock === 1 ? "bundle" : "bundles"} available · ${shippingNote}`}
            {data && !available && (offer || !variants.length || data.status !== "active" ? "This offer is unavailable." : "Choose an available bundle size.")}
          </p>
          <button type="button" className="fleek-offer-detail-add" disabled={!available} onClick={addSelectedOffer}>
            <ShoppingBag size={17} aria-hidden="true" /> Add to cart
          </button>
          <Link href={cartProductPath({ listingId: bundle.listingId, offerId: offer?.id ?? bundle.offerId })} prefetch={false} className="fleek-offer-detail-link" onNavigate={onNavigate}>
            View full product <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {details.status === "loading" && (
        <div className="fleek-offer-detail-skeleton" aria-hidden="true"><span /><span /><span /></div>
      )}
      {details.status === "error" && (
        <div className="fleek-assistant-error">
          <p role="alert">{details.message}</p>
          {details.retryable && <button type="button" onClick={reload}>Try again</button>}
        </div>
      )}
      {data && (
        <>
          {(data.description || facts.length > 0) && (
            <section className="fleek-offer-detail-about" aria-label="About the bundle">
              <h3>{aboutHeading}</h3>
              {data.description && <p>{data.description}</p>}
              {facts.length > 0 && (
                <dl className="fleek-offer-detail-facts">
                  {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                </dl>
              )}
            </section>
          )}
          <div className="fleek-offer-detail-disclosures">
            {data.condition && (
              <OfferDisclosure title="Condition">
                <p>{data.condition}</p>
                {mix.length > 1 && <p>{mix.map(([grade, share]) => `${share}% ${grade}`).join(" · ")}</p>}
              </OfferDisclosure>
            )}
            {composition.length > 0 && (
              <OfferDisclosure title={bundleType === "Exact" ? "Bundle composition" : "Listed composition"}>
                <ul>
                  {composition.map((item, index) => (
                    <li key={`${item.brand}-${item.category}-${index}`}>
                      <strong>{item.quantity} × {item.brand} {item.category.toLowerCase()}</strong>
                      <p>{gradeLabel(item.grade)}{item.sizes.length > 0 && ` · ${item.sizes.join(", ")}`}</p>
                    </li>
                  ))}
                </ul>
              </OfferDisclosure>
            )}
            <OfferDisclosure title="Shipping">
              <p>{shippingNote}.</p>
              {data.shipTo.length > 0 && <p>Ships to {data.shipTo.map((code) => countries.of(code) ?? code).join(", ")}.</p>}
            </OfferDisclosure>
          </div>
        </>
      )}
    </article>
  );
}
