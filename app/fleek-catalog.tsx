"use client";

import { Award, ChevronDown, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useId, useRef, useState, useTransition } from "react";
import {
  catalogFacetKeys, catalogFacetLabels, catalogHref, catalogPriceKeys, catalogSortKeys, catalogSortLabels,
} from "./catalog-navigation";
import type { CatalogCard, CatalogFacets, CatalogFilters } from "./catalog-store";

const related = ["Leather jackets", "Suede jackets", "Puffer jackets", "Denim jackets", "Track jackets", "Workwear jackets"];

type PriceKey = (typeof catalogPriceKeys)[number];
type FilterDraft = Omit<CatalogFilters, PriceKey> & Partial<Record<PriceKey, string>>;

function filterDraft({ totalMin, totalMax, unitMin, unitMax, ...filters }: CatalogFilters): FilterDraft {
  return {
    ...filters,
    totalMin: totalMin?.toString(),
    totalMax: totalMax?.toString(),
    unitMin: unitMin?.toString(),
    unitMax: unitMax?.toString(),
  };
}

function draftFilters({ totalMin, totalMax, unitMin, unitMax, ...draft }: FilterDraft): CatalogFilters {
  return {
    ...draft,
    totalMin: totalMin ? Number(totalMin) : undefined,
    totalMax: totalMax ? Number(totalMax) : undefined,
    unitMin: unitMin ? Number(unitMin) : undefined,
    unitMax: unitMax ? Number(unitMax) : undefined,
  };
}


function Breadcrumb({ label, kind }: { label: string; kind: "Search" | "Discover" }) {
  return (
    <nav className="market-breadcrumb" aria-label="Breadcrumb">
      <Link href="/home">Home</Link><span aria-hidden="true">&gt;</span><strong>{kind}</strong><span aria-hidden="true">&gt;</span><strong aria-current="page">{label}</strong>
    </nav>
  );
}

function ProductCard({ lot, mode }: { lot: CatalogCard; mode: "search" | "discover" }) {
  return (
    <Link className="market-card" href={`/products/${lot.id}`} prefetch={false}>
      <div className="market-card-media">
        <img src={lot.image} alt={lot.imageAlt ?? lot.title} loading="lazy" />
        {lot.choice && <span className="choice-badge"><Award size={12} strokeWidth={1.8} aria-hidden="true" /> Fleek Choice</span>}
        {!lot.choice && !!lot.discount && <span className="discount-badge">{lot.discount}% Discount</span>}
      </div>
      <div className="market-card-body">
        <h2>{lot.title}</h2>
        {mode === "search" && lot.rating !== undefined && (
          <div className="market-card-rating" aria-label={`${lot.rating.toFixed(1)} out of 5 stars`}>
            <span aria-hidden="true">★★★★★</span> {lot.rating.toFixed(1)}
          </div>
        )}
        <div className="market-card-prices">
          <strong className={lot.was ? "price-sale" : ""}>£{lot.price.toLocaleString("en-GB", { maximumFractionDigits: 2 })}</strong>
          {lot.was !== undefined && <s>£{lot.was}</s>}
        </div>
        <span className="market-card-unit">£{lot.unit.toFixed(2)}/pc{lot.quantity ? ` · ${lot.quantity} pcs` : ""}</span>
        <span className="shipping-chip">{lot.shippingIncluded ? "Shipping Inc." : "Shipping extra"}</span>
      </div>
    </Link>
  );
}

function FilterDisclosure({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="filter-disclosure">
      <summary>{title}<ChevronDown size={16} strokeWidth={2} aria-hidden="true" /></summary>
      <div className="filter-options">{children}</div>
    </details>
  );
}

function SearchFilters({ filters, facets, setFilters, onClear, onApply }: {
  filters: FilterDraft;
  facets: CatalogFacets;
  setFilters: (filters: FilterDraft) => void;
  onClear: () => void;
  onApply: (filters: CatalogFilters) => void;
}) {
  const group = useId();
  const requested = draftFilters(filters);
  const invalidPrices = (
    requested.totalMin !== undefined && requested.totalMax !== undefined && requested.totalMin > requested.totalMax
  ) || (
    requested.unitMin !== undefined && requested.unitMax !== undefined && requested.unitMin > requested.unitMax
  );

  return (
    <form className="search-filter-form" onSubmit={(event) => {
      event.preventDefault();
      if (!invalidPrices) onApply(requested);
    }}>
      <FilterDisclosure title="Sort by">
        {catalogSortKeys.map((sort) => (
          <label className="sort-option" key={sort}>
            <input type="radio" name={`${group}-sort`} checked={(filters.sort ?? "relevance") === sort}
              onChange={() => setFilters({ ...filters, sort })} />{catalogSortLabels[sort]}
          </label>
        ))}
      </FilterDisclosure>
      <label className="filter-sale">On sale <input role="switch" type="checkbox" checked={filters.sale ?? false}
        onChange={(event) => setFilters({ ...filters, sale: event.target.checked })} /></label>
      <FilterDisclosure title="Quality Score">
        {[4.5, 4, 3].map((rating) => (
          <button key={rating} type="button" aria-pressed={filters.minRating === rating}
            onClick={() => setFilters({ ...filters, minRating: filters.minRating === rating ? undefined : rating })}>{rating} and above</button>
        ))}
      </FilterDisclosure>
      {catalogFacetKeys.map((name) => {
        const active = filters[name] ?? [];
        const options = [...new Set([...facets[name], ...active])];

        return (
          <FilterDisclosure title={catalogFacetLabels[name]} key={name}>
            {options.map((value) => (
              <button type="button" key={value} aria-pressed={active.includes(value)} onClick={() => {
                const values = active.includes(value) ? active.filter((selected) => selected !== value) : [...active, value].slice(0, 10);
                setFilters({ ...filters, [name]: values });
              }}>{value}</button>
            ))}
          </FilterDisclosure>
        );
      })}
      {([["Total price", "totalMin", "totalMax"], ["Price per piece", "unitMin", "unitMax"]] as const).map(([title, min, max]) => (
        <FilterDisclosure title={title} key={title}>
          <div className="filter-range">
            {([["Min", min], ["Max", max]] as const).map(([label, key]) => (
              <label key={key}>{label} (£)
                <input type="number" min="0" max="1000000" step="0.01" value={filters[key] ?? ""} onChange={(event) => {
                  setFilters({ ...filters, [key]: event.target.value });
                }} />
              </label>
            ))}
          </div>
        </FilterDisclosure>
      ))}
      {invalidPrices && <p className="catalog-filter-error" role="alert">Enter a maximum price at least as high as the minimum.</p>}
      <div className="filter-actions">
        <button type="button" onClick={onClear}>Clear all</button>
        <button type="submit" disabled={invalidPrices}>Apply filters</button>
      </div>
    </form>
  );
}

export function FleekCatalog({ query, mode, path, page, filters, items, total, hasMore, facets }: {
  query: string;
  mode: "search" | "discover";
  path: string;
  page: number;
  filters: CatalogFilters;
  items: CatalogCard[];
  total: number;
  hasMore: boolean;
  facets: CatalogFacets;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState(() => filterDraft(filters));
  const [pending, startTransition] = useTransition();
  const filterDialog = useRef<HTMLDialogElement>(null);
  const label = query ? query.replace(/(^|\s)\S/g, (character) => character.toUpperCase()) : "Wholesale catalog";
  const jacketsPage = /^jackets?$/i.test(query);

  function applyFilters(next: CatalogFilters) {
    setDraft(filterDraft(next));
    filterDialog.current?.close();
    startTransition(() => router.push(catalogHref(path, query, next)));
  }

  function clearFilters() { applyFilters({}); }
  function openFilters() {
    setDraft(filterDraft(filters));
    filterDialog.current?.showModal();
  }

  const filterProps = { filters: draft, facets, setFilters: setDraft, onApply: applyFilters, onClear: clearFilters };

  return (
    <div className={`market-catalog market-results${mode === "discover" ? " market-discover" : ""}`}>
      <Breadcrumb label={label} kind={mode === "search" ? "Search" : "Discover"} />
      <h1>{label}</h1>
      <p className="discover-count" role="status">{pending ? "Updating results…" : `${total.toLocaleString("en-GB")} demo ${total === 1 ? "listing" : "listings"}`}</p>
      <div className="search-body">
        <aside className="search-filters" aria-label="Search filters">
          <SearchFilters {...filterProps} />
        </aside>
        <div className="mobile-filter-row" aria-label="Search filters">
          <button type="button" className="all-filters" aria-label="All filters" onClick={openFilters}><SlidersHorizontal size={16} aria-hidden="true" /></button>
          <button type="button" onClick={openFilters}>Sort By <ChevronDown size={14} aria-hidden="true" /></button>
          <button type="button" aria-pressed={filters.sale ?? false} onClick={() => applyFilters({ ...filters, sale: !filters.sale })}>On sale</button>
          {catalogFacetKeys.map((name) => (
            <button key={name} type="button" onClick={openFilters}>{catalogFacetLabels[name]} <ChevronDown size={14} aria-hidden="true" /></button>
          ))}
        </div>
        <dialog className="filter-dialog" ref={filterDialog} aria-labelledby="mobile-filters-title">
          <div className="mobile-filter-heading">
            <h2 id="mobile-filters-title">Filters</h2>
            <button type="button" className="icon-button" aria-label="Close filters" onClick={() => filterDialog.current?.close()}><X size={20} aria-hidden="true" /></button>
          </div>
          <SearchFilters {...filterProps} />
        </dialog>
        <section className="catalog-results" aria-label="Listings" aria-busy={pending}>
          {items.length ? (
            <div className="market-grid">
              {items.map((lot) => <ProductCard key={lot.id} lot={lot} mode={mode} />)}
            </div>
          ) : (
            <div className="catalog-empty">
              <h2>No results found</h2><p>Try another search or reset your filters.</p>
              <button type="button" onClick={clearFilters}>Clear filters</button>
            </div>
          )}
          {(page > 1 || hasMore) && (
            <nav className="catalog-pagination" aria-label="Catalog pages">
              {page > 1 && <Link href={catalogHref(path, query, filters, page - 1)} prefetch={false}>Previous page</Link>}
              <span aria-current="page">Page {page}</span>
              {hasMore && <Link href={catalogHref(path, query, filters, page + 1)} prefetch={false}>Next page</Link>}
            </nav>
          )}
        </section>
      </div>
      {mode === "discover" && jacketsPage && (
        <section className="related-searches">
          <h2>Related searches</h2>
          <ul>{related.map((term) => (
            <li key={term}><Link href={`/search?q=${encodeURIComponent(term)}`} prefetch={false}>{term}</Link></li>
          ))}</ul>
        </section>
      )}
    </div>
  );
}
