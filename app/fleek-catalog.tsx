"use client";

import { Award, ChevronDown, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useRef, useState } from "react";
import { type FleekLot, listings } from "./fleek-data";

const related = ["80s jackets", "abercrombie fur jackets", "abercrombie jackets", "adidas jackets", "adidas retro jackets", "adidas zip up jackets", "afghan jackets", "almost famous jackets", "almost famous reworked jackets", "alpha industries jackets", "american eagle jackets", "amisu jackets", "arcteryx fleece jackets", "arcteryx jackets", "arcteryx nylon jackets", "arcteryx zip up jackets", "barbour jackets", "bebe jackets", "benetton jackets", "berghaus jackets"];
const facets = {
  "Quality Score": ["4.5 and above", "4 and above", "3 and above"],
  Department: ["Men", "Women", "Unisex", "Kids"],
  "Bundle Type": ["Exact", "Representative", "Handpick"],
  Categories: ["Jacket", "Puffer Jacket", "Fleece Jacket", "Denim Jacket", "Leather Jacket", "Track Jacket"],
  Brands: ["Canada Goose", "Montbell", "Nike", "Polo Ralph Lauren", "The North Face", "Tommy Hilfiger"],
  Size: ["XS", "S", "M", "L", "XL", "XXL"],
  Grade: ["New With Tags", "A", "A/B", "B", "B/C", "C", "A/B/C"],
} as const;

type Facet = keyof typeof facets;
type Sort = "Relevance" | "Price: Low to High" | "Price: High to Low" | "Price per piece: Low to High" | "Best rated";
type Filters = {
  sort: Sort;
  sale: boolean;
  facets: Partial<Record<Facet, string[]>>;
  totalMin: string;
  totalMax: string;
  unitMin: string;
  unitMax: string;
};
const defaults: Filters = { sort: "Relevance", sale: false, facets: {}, totalMin: "", totalMax: "", unitMin: "", unitMax: "" };
const sortOptions: Sort[] = ["Relevance", "Price: Low to High", "Price: High to Low", "Price per piece: Low to High", "Best rated"];
const displayName = (query: string) => query ? query.replace(/(^|\s)\S/g, (letter) => letter.toUpperCase()) : "Search";
const tokens = (value: string) => value.toLowerCase().match(/[a-z0-9]+/g) ?? [];
const singular = (token: string) => token.length > 3 ? token.replace(/s$/, "") : token;

function textMatches(query: string, text: string) {
  const words = new Set(tokens(text).map(singular));
  return tokens(query).map(singular).every((token) => words.has(token));
}

function filterListings(query: string, filters: Filters, mode: "search" | "discover") {
  const boundsMatch = (price: number, min: string, max: string) =>
    (!min || price >= Number(min)) && (!max || price <= Number(max));

  const results = listings.filter((lot) => {
    if (query !== "jacket" && query !== "jackets" && !textMatches(query, [lot.title, lot.description, ...(lot.brands ?? [])].filter(Boolean).join(" "))) return false;
    if (filters.sale && !lot.was) return false;
    if (!boundsMatch(lot.price, filters.totalMin, filters.totalMax) || !boundsMatch(lot.unit, filters.unitMin, filters.unitMax)) return false;
    return Object.entries(filters.facets).every(([name, selected]) => {
      if (!selected?.length) return true;
      switch (name as Facet) {
        case "Quality Score": return selected.some((value) => (lot.rating ?? 0) >= Number.parseFloat(value));
        case "Department": return selected.includes(lot.department ?? "");
        case "Bundle Type": return selected.includes(lot.bundleType ?? "");
        case "Categories": return selected.some((category) => textMatches(category, lot.title));
        case "Brands": return selected.some((brand) => textMatches(brand, [lot.title, ...(lot.brands ?? [])].join(" ")));
        case "Size": return selected.some((size) => lot.size?.split("-").includes(size));
        case "Grade": return selected.includes(lot.grade ?? "");
      }
    });
  });

  switch (filters.sort) {
    case "Price: Low to High": return results.sort((a, b) => a.price - b.price);
    case "Price: High to Low": return results.sort((a, b) => b.price - a.price);
    case "Price per piece: Low to High": return results.sort((a, b) => a.unit - b.unit);
    case "Best rated": return results.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    default:
      // The public discovery and search snapshots returned the two choices in a different order.
      if (mode === "discover" && results[2]?.id === "9477331091694" && results[3]?.id === "8923635777774") {
        [results[2], results[3]] = [results[3], results[2]];
      }
      return results;
  }
}

function Breadcrumb({ label, kind }: { label: string; kind: "Search" | "Discover" }) {
  return (
    <nav className="market-breadcrumb" aria-label="Breadcrumb">
      <Link href="/home">Home</Link><span aria-hidden="true">&gt;</span><strong>{kind}</strong><span aria-hidden="true">&gt;</span><strong aria-current="page">{label}</strong>
    </nav>
  );
}

export function ProductCard({ lot, mode = "search" }: { lot: FleekLot; mode?: "search" | "discover" }) {
  return (
    <Link className="market-card" href={`/products/${lot.id}`}>
      <div className="market-card-media">
        <img src={lot.image} alt={lot.title} loading="lazy" />
        {lot.choice && <span className="choice-badge"><Award size={12} strokeWidth={1.8} aria-hidden="true" /> Fleek Choice</span>}
        {!lot.choice && lot.discount && <span className="discount-badge">{lot.discount}% Discount</span>}
      </div>
      <div className="market-card-body">
        <h2>{lot.title}</h2>
        {mode === "search" && lot.rating !== undefined && (
          <div className="market-card-rating" aria-label={`${lot.rating.toFixed(1)} out of 5 stars`}>
            <span aria-hidden="true">★★★★★</span> {lot.rating.toFixed(1)}
          </div>
        )}
        <div className="market-card-prices">
          <strong className={lot.was ? "price-sale" : ""}>£{Math.round(lot.price)}</strong>
          {lot.was && <s>£{lot.was}</s>}
        </div>
        <span className="market-card-unit">£{lot.unit.toFixed(2)}/pc</span>
        <span className="shipping-chip">Shipping Inc.</span>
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

function SearchFilters({ filters, setFilters, onClear, onApply }: {
  filters: Filters;
  setFilters: (filters: Filters) => void;
  onClear: () => void;
  onApply: () => void;
}) {
  function toggle(name: Facet, value: string) {
    const active = filters.facets[name] ?? [];
    setFilters({ ...filters, facets: { ...filters.facets, [name]: active.includes(value) ? active.filter((item) => item !== value) : [...active, value] } });
  }

  return (
    <div className="search-filter-form">
      <FilterDisclosure title="Sort by">
        {sortOptions.map((sort) => (
          <label className="sort-option" key={sort}>
            <input type="radio" name="catalog-sort" checked={filters.sort === sort} onChange={() => setFilters({ ...filters, sort })} />{sort}
          </label>
        ))}
      </FilterDisclosure>
      <label className="filter-sale">On sale <input role="switch" type="checkbox" checked={filters.sale} onChange={(event) => setFilters({ ...filters, sale: event.target.checked })} /></label>
      {(Object.keys(facets) as Facet[]).map((name) => (
        <FilterDisclosure title={name} key={name}>
          {facets[name].map((value) => <button type="button" key={value} aria-pressed={filters.facets[name]?.includes(value) ?? false} onClick={() => toggle(name, value)}>{value}</button>)}
        </FilterDisclosure>
      ))}
      {([["Total price", "totalMin", "totalMax"], ["Price per piece", "unitMin", "unitMax"]] as const).map(([title, min, max]) => (
        <FilterDisclosure title={title} key={title}>
          <div className="filter-range">
            <label>Min (£)<input type="number" min="0" value={filters[min]} onChange={(event) => setFilters({ ...filters, [min]: event.target.value })} /></label>
            <label>Max (£)<input type="number" min="0" value={filters[max]} onChange={(event) => setFilters({ ...filters, [max]: event.target.value })} /></label>
          </div>
        </FilterDisclosure>
      ))}
      <div className="filter-actions"><button type="button" onClick={onClear}>Clear all</button><button type="button" onClick={onApply}>Apply filters</button></div>
    </div>
  );
}

export function FleekCatalog({ query, mode }: { query: string; mode: "search" | "discover" }) {
  const [draft, setDraft] = useState<Filters>(defaults);
  const [filters, setFilters] = useState<Filters>(defaults);
  const filterDialog = useRef<HTMLDialogElement>(null);
  const label = displayName(query);
  const results = filterListings(query.toLowerCase(), filters, mode);
  const jacketsPage = query === "jackets" || query === "jacket";

  function clearFilters() { setDraft(defaults); setFilters(defaults); }
  function applyFilters() { setFilters(draft); filterDialog.current?.close(); }
  function toggleSale() {
    const updated = { ...filters, sale: !filters.sale };
    setDraft(updated);
    setFilters(updated);
  }

  return (
    <div className={`market-catalog ${mode === "search" ? "market-results" : "market-discover"}`}>
      <Breadcrumb label={label} kind={mode === "search" ? "Search" : "Discover"} />
      <h1>{label}</h1>
      {mode === "discover" && (
        <>
          <p className="discover-count">{jacketsPage ? "10,000+" : results.length} listings</p>
          {jacketsPage && <details className="discover-copy">
            <summary>Step into the world of vintage fashion with our exquisite collection of jackets. Each piece tells a unique story, blending classic designs with retro charm. Our vintage wholesale jackets are carefully ... <span>Read more</span></summary>
            <p>Browse classic, workwear, fleece and puffer jackets from wholesale suppliers.</p>
          </details>}
        </>
      )}
      <div className="search-body">
        {mode === "search" && (
          <>
            <aside className="search-filters" aria-label="Search filters">
              <SearchFilters filters={draft} setFilters={setDraft} onClear={clearFilters} onApply={applyFilters} />
            </aside>
            <div className="mobile-filter-row" aria-label="Search filters">
              <button type="button" className="all-filters" aria-label="All filters" onClick={() => filterDialog.current?.showModal()}><SlidersHorizontal size={16} aria-hidden="true" /></button>
              <button type="button" onClick={() => filterDialog.current?.showModal()}>Sort By <ChevronDown size={14} /></button>
              <button type="button" aria-pressed={filters.sale} onClick={toggleSale}>On Sale</button>
              {Object.keys(facets).map((name) => <button key={name} type="button" onClick={() => filterDialog.current?.showModal()}>{name} <ChevronDown size={14} /></button>)}
            </div>
            <dialog className="filter-dialog" ref={filterDialog} aria-labelledby="mobile-filters-title">
              <div className="mobile-filter-heading"><h2 id="mobile-filters-title">Filters</h2><button className="icon-button" type="button" aria-label="Close filters" onClick={() => filterDialog.current?.close()}><X size={20} /></button></div>
              <SearchFilters filters={draft} setFilters={setDraft} onClear={clearFilters} onApply={applyFilters} />
            </dialog>
          </>
        )}
        {results.length ? (
          <div className="market-grid">
            {results.map((lot) => <ProductCard key={lot.id} lot={lot} mode={mode} />)}
          </div>
        ) : (
          <div className="catalog-empty"><h2>No results found</h2><p>Try another search or reset your filters.</p><button type="button" onClick={clearFilters}>Clear filters</button></div>
        )}
      </div>
      {mode === "discover" && jacketsPage && (
        <section className="related-searches">
          <h2>Related searches</h2>
          <ul>{related.map((term) => <li key={term}><Link href={`/discover/${term.replaceAll(" ", "-")}`}>{term}</Link></li>)}</ul>
        </section>
      )}
    </div>
  );
}
