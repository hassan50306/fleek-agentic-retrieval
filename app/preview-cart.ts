import { useEffect, useState } from "react";
import { maxBundlesPerLine, maxCartLines } from "../mcp/cart-input";
import { listings } from "./fleek-data";

const cartKey = "fleek-preview-cart";

export type PreviewCartLine = {
  lotId: string;
  title: string;
  image: string;
  pieces: number;
  bundles: number;
  price?: number;
  stock?: number;
};

export type PreviewCart = Record<string, number | PreviewCartLine>;

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function isPreviewCartLine(value: unknown): value is PreviewCartLine {
  if (typeof value !== "object" || value === null) return false;
  const line = value as Partial<PreviewCartLine>;
  return typeof line.lotId === "string" && typeof line.title === "string" && typeof line.image === "string"
    && isPositiveInteger(line.pieces) && isPositiveInteger(line.bundles);
}

export function readPreviewCart(): PreviewCart {
  const saved: unknown = JSON.parse(sessionStorage.getItem(cartKey) ?? "{}");
  if (typeof saved !== "object" || saved === null || Array.isArray(saved)) return {};
  return Object.fromEntries(Object.entries(saved).filter(([, value]) => isPositiveInteger(value) || isPreviewCartLine(value)));
}

export function writePreviewCart(cart: PreviewCart) {
  sessionStorage.setItem(cartKey, JSON.stringify(cart));
  window.dispatchEvent(new Event("fleek-cart-update"));
}

export function usePreviewCart() {
  const [cart, setCart] = useState<PreviewCart>({});

  useEffect(() => {
    function refresh() {
      try { setCart(readPreviewCart()); }
      catch { setCart({}); }
    }
    refresh();
    window.addEventListener("fleek-cart-update", refresh);
    return () => window.removeEventListener("fleek-cart-update", refresh);
  }, []);

  return cart;
}

export function previewCartLines(cart: PreviewCart) {
  return Object.entries(cart).flatMap(([key, value]) => {
    if (typeof value !== "number") {
      const prefix = `${value.lotId}/`;
      const offerId = key.startsWith(prefix) ? key.slice(prefix.length) : undefined;
      const price = typeof value.price === "number" && Number.isFinite(value.price) && value.price >= 0
        ? value.price
        : undefined;
      return [{ key, ...value, offerId, price, maxBundles: previewQuantityLimit(value.stock) }];
    }
    const lot = listings.find(({ id }) => id === key);
    return lot ? [{
      key, lotId: lot.id, title: lot.title, image: lot.image,
      pieces: lot.quantity ?? Math.round(lot.price / lot.unit), bundles: value, offerId: undefined, price: lot.price, maxBundles: maxBundlesPerLine,
    }] : [];
  });
}

export function addPreviewBundle(
  { offerId, stock, ...product }: Omit<PreviewCartLine, "bundles"> & { offerId?: string },
) {
  const cart = readPreviewCart();
  const key = offerId ? `${product.lotId}/${offerId}` : product.lotId;
  const saved = cart[key];
  const bundles = (typeof saved === "number" ? saved : saved?.bundles ?? 0) + 1;

  if (!saved && Object.keys(cart).length >= maxCartLines) {
    return `Your preview cart can hold up to ${maxCartLines} different offers.`;
  }
  if (stock !== undefined && bundles > stock) {
    return "You’ve added all the available bundles for this size.";
  }
  if (bundles > maxBundlesPerLine) {
    return `Your preview cart can hold up to ${maxBundlesPerLine} bundles per offer.`;
  }

  cart[key] = { ...product, bundles, stock };
  writePreviewCart(cart);
}

export function removePreviewBundle(key: string) {
  const cart = readPreviewCart();
  delete cart[key];
  writePreviewCart(cart);
}

function previewQuantityLimit(stock: unknown) {
  return isPositiveInteger(stock) ? Math.min(stock, maxBundlesPerLine) : maxBundlesPerLine;
}

export function changePreviewBundleCount(key: string, change: -1 | 1) {
  const cart = readPreviewCart();
  const saved = cart[key];
  if (saved === undefined) return;
  const quantity = (typeof saved === "number" ? saved : saved.bundles) + change;
  const limit = typeof saved === "number" ? maxBundlesPerLine : previewQuantityLimit(saved.stock);
  if (quantity < 1 || (change === 1 && quantity > limit)) return;
  cart[key] = typeof saved === "number" ? quantity : { ...saved, bundles: quantity };
  writePreviewCart(cart);
}
