"use client";

import {
  Archive,
  Bookmark,
  Check,
  ChevronDown,
  MapPin,
  Package,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from "react";
import {
  categories,
  type Category,
  findLots,
  formatPrice,
  type Grade,
  type ListingType,
  type Lot,
  lots,
  type SortOrder,
} from "./catalog";

const gradeOptions: Grade[] = ["A", "A/B", "B"];
const typeOptions: ListingType[] = ["Exact", "Representative"];

function toggle<T>(values: T[], value: T) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

function photoPosition(imageIndex: number): CSSProperties {
  const column = imageIndex % 3;
  const row = Math.floor(imageIndex / 3);
  return { backgroundPosition: `${column * 50}% ${row * 100}%` };
}

function LotPhoto({ lot, className = "" }: { lot: Lot; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`lot-photo ${className}`}
      style={photoPosition(lot.imageIndex)}
    />
  );
}

function LotCard({
  lot,
  isSaved,
  onOpen,
  onSave,
}: {
  lot: Lot;
  isSaved: boolean;
  onOpen: () => void;
  onSave: () => void;
}) {
  return (
    <article className="lot-card">
      <div className="lot-media">
        <button type="button" className="lot-photo-button" aria-label={`View ${lot.title}`} onClick={onOpen}>
          <LotPhoto lot={lot} />
        </button>
        <span className={`lot-badge ${!lot.inStock ? "lot-badge-muted" : ""}`}>
          {lot.inStock ? `Grade ${lot.grade}` : "Sold out"}
        </span>
        <button
          type="button"
          className="save-button"
          aria-label={`Save ${lot.title}`}
          aria-pressed={isSaved}
          onClick={onSave}
        >
          <Bookmark size={17} aria-hidden="true" />
        </button>
      </div>
      <div className="lot-content">
        <div className="lot-eyebrow">
          <span>{lot.category}</span>
          <span>{lot.listingType}</span>
        </div>
        <h3><button type="button" className="lot-title" onClick={onOpen}>{lot.title}</button></h3>
        <div className="lot-supplier">
          <span>{lot.supplier}</span><span aria-hidden="true">·</span><span>{lot.origin}</span>
        </div>
        <div className="lot-pricing">
          <div><strong>{formatPrice(lot.pricePerPiece)}</strong> <span>/ piece</span></div>
          <span>{lot.pieces} pieces · {formatPrice(lot.pricePerPiece * lot.pieces)} lot</span>
        </div>
      </div>
    </article>
  );
}

function LotDetails({
  lot,
  isSaved,
  onSave,
  onClose,
}: {
  lot: Lot | null;
  isSaved: boolean;
  onSave: () => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (lot && element && !element.open) element.showModal();
  }, [lot]);

  return (
    <dialog className="lot-dialog" ref={dialog} onClose={onClose} aria-labelledby="lot-dialog-title">
      {lot && (
        <div className="lot-dialog-layout">
          <button
            type="button"
            className="dialog-close"
            onClick={() => dialog.current?.close()}
            aria-label="Close listing details"
          >
            <X size={20} aria-hidden="true" />
          </button>
          <LotPhoto lot={lot} className="dialog-photo" />
          <div className="dialog-content">
            <div className="lot-eyebrow">
              <span>{lot.category}</span><span>Grade {lot.grade}</span>
            </div>
            <h2 id="lot-dialog-title">{lot.title}</h2>
            <p>{lot.description}</p>
            <div className="dialog-supplier">
              <MapPin size={16} aria-hidden="true" /> {lot.supplier} · {lot.origin}
            </div>
            <dl className="dialog-facts">
              <div><dt>Availability</dt><dd>{lot.inStock ? "In stock" : "Sold out"}</dd></div>
              <div><dt>Lot size</dt><dd>{lot.pieces} pieces</dd></div>
              <div><dt>Price per piece</dt><dd>{formatPrice(lot.pricePerPiece)}</dd></div>
              <div><dt>Lot price</dt><dd>{formatPrice(lot.pricePerPiece * lot.pieces)}</dd></div>
            </dl>
            <p className="listing-note">
              <strong>{lot.listingType} listing.</strong>{" "}
              {lot.listingType === "Exact"
                ? "The listing describes the pieces in this lot."
                : "Individual pieces can vary from the examples shown."}
            </p>
            <button className="primary-button" type="button" onClick={onSave}>
              {isSaved ? <Check size={17} aria-hidden="true" /> : <Bookmark size={17} aria-hidden="true" />}
              {isSaved ? "Remove from shortlist" : "Save to shortlist"}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

export function Marketplace() {
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"browse" | "saved">("browse");
  const [category, setCategory] = useState<Category>("All");
  const [grades, setGrades] = useState<Grade[]>([]);
  const [listingTypes, setListingTypes] = useState<ListingType[]>([]);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [minPieces, setMinPieces] = useState<number | null>(null);
  const [inStock, setInStock] = useState(true);
  const [sort, setSort] = useState<SortOrder>("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [activeLot, setActiveLot] = useState<Lot | null>(null);

  const filtered = findLots(lots, { query, category, grades, listingTypes, maxPrice, minPieces, inStock, sort });
  const saved = lots.filter((lot) => savedIds.includes(lot.id));
  const results = view === "saved" ? saved : filtered;
  const selectedFilters = grades.length + listingTypes.length + Number(maxPrice !== null) + Number(minPieces !== null) + Number(!inStock);

  function clearSearch() {
    setSearchInput("");
    setQuery("");
  }

  function resetFilters() {
    setGrades([]);
    setListingTypes([]);
    setMaxPrice(null);
    setMinPieces(null);
    setInStock(true);
  }

  function resetBrowse() {
    clearSearch();
    resetFilters();
    setCategory("All");
    setSort("featured");
    setView("browse");
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setQuery(searchInput.trim());
    showSection("browse");
  }

  function showSection(nextView: "browse" | "saved") {
    setView(nextView);
    document.getElementById("catalog")?.scrollIntoView({ block: "start" });
  }

  function saveLot(lot: Lot) {
    setSavedIds((current) => toggle(current, lot.id));
  }

  return (
    <div id="top">
      <a className="skip-link" href="#catalog">Skip to catalog</a>
      <header className="site-header">
        <div className="frame header-inner">
          <a className="brand" href="#top" onClick={resetBrowse} aria-label="Lotroom home">
            <span className="brand-mark"><Archive size={20} strokeWidth={2.3} aria-hidden="true" /></span>
            <span>Lotroom<span className="brand-period">.</span></span>
          </a>
          <nav className="header-nav" aria-label="Marketplace">
            <button
              type="button"
              className="header-link"
              aria-current={view === "browse" ? "page" : undefined}
              onClick={() => showSection("browse")}
            >
              Browse lots
            </button>
            <button
              type="button"
              className="header-link header-save"
              aria-current={view === "saved" ? "page" : undefined}
              onClick={() => showSection("saved")}
            >
              <Bookmark size={17} aria-hidden="true" />
              <span>Shortlist</span>
              {savedIds.length > 0 && <span className="saved-count">{savedIds.length}</span>}
            </button>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="frame hero-inner">
            <div className="hero-content">
              <span className="hero-label"><Package size={15} aria-hidden="true" /> Wholesale vintage</span>
              <h1 id="hero-title">Find stock for<br className="hero-break" /> your next drop.</h1>
              <p>Browse secondhand bundles by style, grade and price.</p>
              <form className="search-form" role="search" onSubmit={submitSearch}>
                <Search size={21} aria-hidden="true" />
                <label className="sr-only" htmlFor="marketplace-search">Search wholesale lots</label>
                <input
                  id="marketplace-search"
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Try workwear jackets or vintage denim"
                />
                <button className="search-button" type="submit">Search</button>
              </form>
            </div>
            <div className="hero-art" aria-hidden="true">
              <LotPhoto lot={lots[1]} className="hero-photo hero-photo-left" />
              <LotPhoto lot={lots[0]} className="hero-photo hero-photo-right" />
            </div>
          </div>
        </section>

        <section id="catalog" className="frame catalog" aria-labelledby="catalog-title">
          <div className="catalog-top">
            <div>
              <h2 id="catalog-title">{view === "saved" ? "Your shortlist" : "Browse wholesale lots"}</h2>
              <p className="catalog-subtitle" aria-live="polite">
                {results.length} {results.length === 1 ? "lot" : "lots"} {view === "saved" ? "saved" : "found"}
                {view === "browse" && query && <> for <strong>“{query}”</strong></>}
              </p>
            </div>
            {view === "browse" && (
              <div className="catalog-actions">
                <button
                  type="button"
                  className="filter-toggle outline-button"
                  aria-expanded={filtersOpen}
                  aria-controls="catalog-filters"
                  onClick={() => setFiltersOpen((open) => !open)}
                >
                  <SlidersHorizontal size={16} aria-hidden="true" />
                  Filters{selectedFilters ? ` (${selectedFilters})` : ""}
                </button>
                <label className="sort-field">
                  <span className="sort-label">Sort by</span>
                  <span className="select-control">
                    <select aria-label="Sort listings" value={sort} onChange={(event) => setSort(event.target.value as SortOrder)}>
                      <option value="featured">Featured</option>
                      <option value="price-asc">Price: low to high</option>
                      <option value="price-desc">Price: high to low</option>
                      <option value="quantity">Largest lots</option>
                    </select>
                    <ChevronDown size={16} aria-hidden="true" />
                  </span>
                </label>
              </div>
            )}
          </div>

          {view === "browse" && (
            <nav className="category-bar" aria-label="Categories">
              {categories.map((item) => (
                <button
                  className="category-button"
                  type="button"
                  key={item}
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                >
                  {item === "All" ? "All lots" : item}
                </button>
              ))}
            </nav>
          )}

          <div className={`catalog-layout ${view === "saved" ? "saved-layout" : ""}`}>
            {view === "browse" && (
              <aside id="catalog-filters" className={`filters ${filtersOpen ? "filters-open" : ""}`} aria-label="Listing filters">
                <div className="filter-header">
                  <h3><SlidersHorizontal size={17} aria-hidden="true" /> Filters</h3>
                  <button type="button" className="text-button" onClick={resetFilters} disabled={selectedFilters === 0}>Reset</button>
                </div>
                <fieldset>
                  <legend>Condition grade</legend>
                  {gradeOptions.map((grade) => (
                    <label className="check-option" key={grade}>
                      <input type="checkbox" checked={grades.includes(grade)} onChange={() => setGrades((current) => toggle(current, grade))} />
                      <span>Grade {grade}</span>
                    </label>
                  ))}
                </fieldset>
                <fieldset>
                  <legend>Listing type</legend>
                  {typeOptions.map((type) => (
                    <label className="check-option" key={type}>
                      <input type="checkbox" checked={listingTypes.includes(type)} onChange={() => setListingTypes((current) => toggle(current, type))} />
                      <span>{type}</span>
                    </label>
                  ))}
                </fieldset>
                <fieldset className="filter-selects">
                  <legend>Price &amp; quantity</legend>
                  <label>
                    <span>Maximum per piece</span>
                    <span className="select-control">
                      <select value={maxPrice ?? ""} onChange={(event) => setMaxPrice(event.target.value ? Number(event.target.value) : null)}>
                        <option value="">Any price</option>
                        {[10, 15, 20, 25].map((amount) => <option key={amount} value={amount}>{formatPrice(amount)}</option>)}
                      </select>
                      <ChevronDown size={15} aria-hidden="true" />
                    </span>
                  </label>
                  <label>
                    <span>Minimum lot size</span>
                    <span className="select-control">
                      <select value={minPieces ?? ""} onChange={(event) => setMinPieces(event.target.value ? Number(event.target.value) : null)}>
                        <option value="">Any quantity</option>
                        {[10, 20, 30, 50].map((amount) => <option key={amount} value={amount}>{amount} pieces</option>)}
                      </select>
                      <ChevronDown size={15} aria-hidden="true" />
                    </span>
                  </label>
                </fieldset>
                <label className="check-option availability">
                  <input type="checkbox" checked={inStock} onChange={(event) => setInStock(event.target.checked)} />
                  <span>In stock only</span>
                </label>
              </aside>
            )}

            <div className="results">
              {query && view === "browse" && (
                <button type="button" className="query-chip" onClick={clearSearch} aria-label={`Clear search for ${query}`}>
                  {query}<X size={15} aria-hidden="true" />
                </button>
              )}
              {results.length ? (
                <div className="lot-grid">
                  {results.map((lot) => (
                    <LotCard
                      key={lot.id}
                      lot={lot}
                      isSaved={savedIds.includes(lot.id)}
                      onOpen={() => setActiveLot(lot)}
                      onSave={() => saveLot(lot)}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  {view === "saved" ? <Bookmark size={28} aria-hidden="true" /> : <Search size={28} aria-hidden="true" />}
                  <h3>{view === "saved" ? "Your shortlist is empty" : "No matching lots"}</h3>
                  <p>
                    {view === "saved"
                      ? "Save a lot while browsing to collect it here."
                      : "Try a shorter search or adjust the filters."}
                  </p>
                  <button type="button" className="outline-button" onClick={resetBrowse}>
                    {view === "saved" ? "Browse lots" : "Clear search and filters"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="frame footer-inner">
          <span className="footer-brand">Lotroom.</span>
          <span>Demo catalog with fictional inventory, suppliers and photos.</span>
        </div>
      </footer>

      <LotDetails
        lot={activeLot}
        isSaved={activeLot ? savedIds.includes(activeLot.id) : false}
        onSave={() => { if (activeLot) saveLot(activeLot); }}
        onClose={() => setActiveLot(null)}
      />
    </div>
  );
}
