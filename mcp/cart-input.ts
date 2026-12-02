import { z } from "zod";

export const maxCartLines = 10;
export const maxBundlesPerLine = 99;
const catalogId = z.string().min(1).max(120).regex(/^[a-z0-9][a-z0-9-]*$/);

const checkoutLineInput = z.strictObject({
  listingId: catalogId,
  offerId: catalogId.optional(),
  bundles: z.number().int().min(1).max(maxBundlesPerLine),
});

export type CheckoutCartItem = z.infer<typeof checkoutLineInput>;

export const checkoutCartInput = z.array(checkoutLineInput).min(1).max(maxCartLines).refine(
  (items) => new Set(items.map(({ listingId, offerId }) => `${listingId}/${offerId ?? ""}`)).size === items.length,
  { message: "Each offer can appear only once in the cart." },
);

export function checkoutPath(items: readonly CheckoutCartItem[]) {
  const params = new URLSearchParams({ cart: JSON.stringify(items) });
  return `/checkout?${params}`;
}

export function cartProductPath({ listingId, offerId }: Pick<CheckoutCartItem, "listingId" | "offerId">) {
  const path = `/products/${encodeURIComponent(listingId)}`;
  return offerId ? `${path}?${new URLSearchParams({ offer: offerId })}` : path;
}
