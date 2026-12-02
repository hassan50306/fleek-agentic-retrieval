import { bundleDetailsInput } from "../../../../mcp/catalog";
import type { OfferDetailData } from "../../../assistant/offer-detail-data";
import { getCatalogLot } from "../../../catalog-store";

const responseHeaders = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const input = bundleDetailsInput.safeParse({ listingId: searchParams.get("listingId") });
  if (!input.success) {
    return Response.json({ error: "Choose a valid bundle." }, { status: 400, headers: responseHeaders });
  }

  try {
    const lot = await getCatalogLot(input.data.listingId);
    if (!lot || lot.id !== input.data.listingId || lot.status === "inactive") {
      return Response.json({ error: "This listing is no longer available." }, { status: 404, headers: responseHeaders });
    }

    const {
      id, title, image, images, imageAlt, category, categories, department,
      description, condition, quantity, grade, gradeMix, brands, supplier, size, sizes, materials, colors,
      variants, composition, status, shipTo, shippingIncluded, bundleType,
    } = lot;
    const detail: OfferDetailData = {
      id, title, image, images, imageAlt, category, categories, department,
      description, condition, quantity, grade, gradeMix, brands, supplier, size, sizes, materials, colors,
      variants, composition, status, shipTo, shippingIncluded, bundleType,
    };
    return Response.json(detail, { headers: responseHeaders });
  } catch {
    return Response.json({ error: "Couldn’t load bundle details. Try again." }, { status: 502, headers: responseHeaders });
  }
}
