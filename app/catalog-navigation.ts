import type { CatalogFilters } from "./catalog-store";

export type CatalogSearchParams = Record<string, string | string[] | undefined>;

export const catalogFacetLabels = {
  departments: "Department",
  bundleTypes: "Bundle Type",
  categories: "Categories",
  brands: "Brands",
  sizes: "Size",
  grades: "Grade",
} as const;

export const catalogSortLabels = {
  relevance: "Relevance",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  "unit-asc": "Price per piece: Low to High",
  "rating-desc": "Best rated",
} as const;

export const catalogFacetKeys = Object.keys(catalogFacetLabels) as (keyof typeof catalogFacetLabels)[];
export const catalogSortKeys = Object.keys(catalogSortLabels) as (keyof typeof catalogSortLabels)[];
export const catalogPriceKeys = ["totalMin", "totalMax", "unitMin", "unitMax"] as const;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

export function parseCatalogRequest(params: CatalogSearchParams) {
  const query = first(params.q).slice(0, 160);
  const requestedPage = Number(first(params.page));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, 1000) : 1;

  const sort = catalogSortKeys.find((key) => key === first(params.sort));
  const filters: CatalogFilters = {};
  if (sort && sort !== "relevance") filters.sort = sort;
  if (first(params.sale) === "1") filters.sale = true;

  const rating = Number(first(params.minRating));
  if ([3, 4, 4.5].includes(rating)) filters.minRating = rating;

  for (const key of catalogFacetKeys) {
    const raw = params[key];
    const values = Array.isArray(raw) ? raw : raw ? [raw] : [];
    const selected = [...new Set(values.map((value) => value.trim().slice(0, 80)).filter(Boolean))].slice(0, 10);
    if (selected.length) filters[key] = selected;
  }

  for (const key of catalogPriceKeys) {
    const value = first(params[key]);
    const amount = Number(value);
    if (value && Number.isFinite(amount) && amount >= 0 && amount <= 1000000) filters[key] = amount;
  }

  return { query, page, filters };
}

export function catalogHref(path: string, query: string, filters: CatalogFilters, page = 1) {
  const params = new URLSearchParams();
  if (query && path === "/search") params.set("q", query);
  if (filters.sort && filters.sort !== "relevance") params.set("sort", filters.sort);
  if (filters.sale) params.set("sale", "1");
  if (filters.minRating !== undefined) params.set("minRating", String(filters.minRating));
  for (const key of catalogFacetKeys) {
    for (const value of filters[key] ?? []) params.append(key, value);
  }
  for (const key of catalogPriceKeys) {
    if (filters[key] !== undefined) params.set(key, String(filters[key]));
  }
  if (page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `${path}?${search}` : path;
}
