const cartKey = "fleek-preview-cart";

export type PreviewCartLine = {
  lotId: string;
  title: string;
  image: string;
  pieces: number;
  bundles: number;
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
