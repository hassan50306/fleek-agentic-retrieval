import "server-only";

import { cache } from "react";
import seed from "../data/catalog.json";
import type { CatalogData, CatalogLot } from "./catalog-types";

export const catalogPageSize = 24;

export type CatalogSort = "relevance" | "price-asc" | "price-desc" | "unit-asc" | "rating-desc";

export type CatalogFacets = {
  departments: string[];
  bundleTypes: string[];
  categories: string[];
  brands: string[];
  sizes: string[];
  grades: string[];
};

export type CatalogFilters = Partial<CatalogFacets> & {
  sort?: CatalogSort;
  sale?: boolean;
  minRating?: number;
  totalMin?: number;
  totalMax?: number;
  unitMin?: number;
  unitMax?: number;
};

export type CatalogCard = Pick<CatalogLot,
  "id" | "title" | "image" | "imageAlt" | "price" | "unit" | "was" | "choice" | "discount" |
  "rating" | "category" | "quantity" | "shippingIncluded" | "status"
>;

type CatalogSearch = {
  query?: string;
  page?: number;
  filters?: CatalogFilters;
};

type CatalogResults = {
  items: CatalogCard[];
  total: number;
  hasMore: boolean;
  facets: CatalogFacets;
};

const localCatalog = seed as CatalogData;
const activeLocalLots = localCatalog.lots.filter((lot) => lot.status === "active");

const sortedUnique = (values: string[]) => [...new Set(values)].sort();
const localFacets = {
  departments: sortedUnique(activeLocalLots.map((lot) => lot.department)),
  bundleTypes: sortedUnique(activeLocalLots.map((lot) => lot.bundleType)),
  categories: sortedUnique(activeLocalLots.flatMap((lot) => lot.categories)),
  brands: sortedUnique(activeLocalLots.flatMap((lot) => lot.brands)),
  sizes: sortedUnique(activeLocalLots.flatMap((lot) => lot.sizes)),
  grades: sortedUnique(activeLocalLots.map((lot) => lot.grade)),
} satisfies CatalogFacets;

// Keep tokenization aligned with fleek_demo.lexical_words in the catalog migration.
function lexicalWords(value: string) {
  return (value.toLowerCase().match(/[a-z0-9]+/g) ?? []).map((word) => {
    if (word.length > 4 && word.endsWith("ies")) return word.slice(0, -3) + "y";
    if (word.length > 4 && /(?:sses|shes|ches|xes)$/.test(word)) return word.slice(0, -2);
    if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
    return word;
  });
}

function catalogCard(lot: CatalogLot): CatalogCard {
  const { id, title, image, imageAlt, price, unit, was, choice, discount, rating, category, quantity, shippingIncluded, status } = lot;
  return { id, title, image, imageAlt, price, unit, was, choice, discount, rating, category, quantity, shippingIncluded, status };
}

const localIndex = activeLocalLots.map((lot) => ({
  lot,
  titleWords: new Set(lexicalWords(lot.title)),
  words: new Set(lexicalWords(`${lot.title} ${lot.searchText}`)),
}));

function matchesFilters(lot: CatalogLot, filters: CatalogFilters) {
  const choiceMatches = (choices: string[] | undefined, values: string[]) =>
    !choices?.length || choices.some((choice) => values.includes(choice));

  return (!filters.sale || lot.was != null) &&
    (filters.minRating === undefined || lot.rating >= filters.minRating) &&
    (filters.totalMin === undefined || lot.price >= filters.totalMin) &&
    (filters.totalMax === undefined || lot.price <= filters.totalMax) &&
    (filters.unitMin === undefined || lot.unit >= filters.unitMin) &&
    (filters.unitMax === undefined || lot.unit <= filters.unitMax) &&
    choiceMatches(filters.departments, [lot.department]) &&
    choiceMatches(filters.bundleTypes, [lot.bundleType]) &&
    choiceMatches(filters.categories, lot.categories) &&
    choiceMatches(filters.brands, lot.brands) &&
    choiceMatches(filters.sizes, lot.sizes) &&
    choiceMatches(filters.grades, [lot.grade]);
}

function searchLocal(query: string, page: number, filters: CatalogFilters): CatalogResults {
  const terms = lexicalWords(query);
  const sort = filters.sort ?? "relevance";
  const matches = localIndex
    .filter(({ lot, words }) => terms.every((term) => words.has(term)) && matchesFilters(lot, filters))
    .map(({ lot, titleWords }) => ({ lot, titleMatch: terms.length > 0 && terms.every((term) => titleWords.has(term)) }))
    .sort((a, b) => {
      const aLot = a.lot;
      const bLot = b.lot;
      const sortDifference = {
        relevance: Number(b.titleMatch) - Number(a.titleMatch),
        "price-asc": aLot.price - bLot.price,
        "price-desc": bLot.price - aLot.price,
        "unit-asc": aLot.unit - bLot.unit,
        "rating-desc": bLot.rating - aLot.rating,
      }[sort];

      return sortDifference || (bLot.publishedAt ?? "").localeCompare(aLot.publishedAt ?? "") || aLot.id.localeCompare(bLot.id);
    });

  const start = (page - 1) * catalogPageSize;
  return {
    items: matches.slice(start, start + catalogPageSize).map(({ lot }) => catalogCard(lot)),
    total: matches.length,
    hasMore: start + catalogPageSize < matches.length,
    facets: localFacets,
  };
}

function supabaseConfig() {
  const url = process.env.SUPABASE_URL?.trim() || process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_PUBLISHABLE_KEY?.trim() || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url && !key) return null;
  if (!url || !key) throw new Error("The Supabase catalog needs both its URL and publishable key.");
  return { url, key };
}

async function catalogRpc<Result>(
  connection: NonNullable<ReturnType<typeof supabaseConfig>>,
  name: string,
  args: object,
): Promise<Result> {
  const response = await fetch(new URL(`/rest/v1/rpc/${name}`, connection.url), {
    method: "POST",
    headers: { apikey: connection.key, "Content-Type": "application/json" },
    body: JSON.stringify(args),
    cache: "no-store",
    signal: AbortSignal.timeout(5_000),
  });
  if (!response.ok) throw new Error(`The Supabase catalog request returned HTTP ${response.status}.`);
  return response.json() as Promise<Result>;
}

export async function searchCatalog({ query = "", page = 1, filters = {} }: CatalogSearch): Promise<CatalogResults> {
  const catalogQuery = query.slice(0, 256).trim();
  const catalogPage = Math.max(1, Math.min(10_000, Math.trunc(page) || 1));
  const connection = supabaseConfig();

  return connection
    ? catalogRpc<CatalogResults>(connection, "fleek_catalog_search", { query: catalogQuery, filters, page: catalogPage })
    : searchLocal(catalogQuery, catalogPage, filters);
}

export const getCatalogLot = cache(async (id: string): Promise<CatalogLot | null> => {
  const connection = supabaseConfig();
  if (connection) return catalogRpc<CatalogLot | null>(connection, "fleek_catalog_lot", { listing_id: id });

  return localCatalog.lots.find((lot) => lot.id === id && lot.status !== "inactive") ?? null;
});
