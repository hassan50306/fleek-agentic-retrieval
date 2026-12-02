import type { CatalogLot } from "../catalog-types";

export type OfferDetailData = Pick<CatalogLot,
  "id" | "title" | "image" | "images" | "imageAlt" | "category" | "categories" | "department" |
  "description" | "condition" | "quantity" | "grade" | "gradeMix" | "brands" | "supplier" |
  "size" | "sizes" | "materials" | "colors" | "variants" | "composition" | "status" |
  "shipTo" | "shippingIncluded" | "bundleType"
>;
