import { z } from "zod";
import { bundleDetailsInput, getBundleDetails } from "./catalog.ts";
import { checkoutCartInput, checkoutPath, maxBundlesPerLine, maxCartLines } from "./cart-input.ts";

const offerCart = checkoutCartInput.refine((cart) => cart.every(({ offerId }) => offerId !== undefined), {
  message: "Every cart item needs an exact offer ID.",
});

export const addToCartInput = bundleDetailsInput.required().extend({
  bundles: z.number().int().min(1).max(maxBundlesPerLine).describe("Desired total number of bundles for this offer."),
  cart: offerCart.or(z.tuple([])).optional()
    .describe("The last cart returned by the tool. Each line needs a listing ID, exact offer ID and bundle count."),
});

export const addToCartOutput = z.object({ cart: offerCart });

export const checkoutInput = z.strictObject({
  cart: offerCart.describe("The cart returned by add_to_cart."),
});

export const checkoutOutput = z.object({ checkoutUrl: z.url() });

type Cart = z.infer<typeof offerCart>;
type AddToCartInput = z.infer<typeof addToCartInput>;
type CheckoutInput = z.infer<typeof checkoutInput>;

export class CartError extends Error {}

async function checkStock({ listingId, offerId, bundles }: Cart[number]) {
  const { bundle, message } = await getBundleDetails({ listingId, offerId });
  if (!bundle) throw new CartError(message ?? "This offer is no longer available.");
  if (bundles > bundle.stock) {
    throw new CartError(`Only ${bundle.stock} available for ${bundle.title} (${bundle.quantity} pieces per bundle).`);
  }
}

export async function addToCart({ listingId, offerId, bundles, cart = [] }: AddToCartInput) {
  const line = { listingId, offerId, bundles };
  const index = cart.findIndex((item) => item.listingId === listingId && item.offerId === offerId);
  if (index === -1 && cart.length >= maxCartLines) {
    throw new CartError(`The preview cart can hold up to ${maxCartLines} different offers.`);
  }

  await checkStock(line);
  return {
    cart: index === -1 ? [...cart, line] : cart.map((item, position) => position === index ? line : item),
  };
}

export async function checkout({ cart }: CheckoutInput, storefrontOrigin: string | undefined) {
  if (!storefrontOrigin) throw new CartError("The demo checkout page is not configured.");
  await Promise.all(cart.map(checkStock));
  return { checkoutUrl: new URL(checkoutPath(cart), storefrontOrigin).href };
}
