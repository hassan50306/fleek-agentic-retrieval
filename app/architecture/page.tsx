import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Boxes, BrainCircuit, Check, Database, Layers3, MessageSquare, PackageCheck, Plug, ShoppingBag, X } from "lucide-react";
import catalog from "../../data/catalog.json";
import "./architecture.css";

export const metadata: Metadata = {
  title: "Technical walkthrough | Fleek sourcing prototype",
  description: "An architecture and data walkthrough of the Fleek sourcing prototype.",
};

const catalogStats = [
  { label: "Listings", value: catalog.lots.length },
  { label: "Offers", value: catalog.lots.reduce((total, lot) => total + lot.variants.length, 0) },
  { label: "Suppliers", value: catalog.suppliers.length },
];

const sections = [
  { id: "architecture", label: "Architecture" },
  { id: "retrieval", label: "Retrieval" },
  { id: "data-model", label: "Data model" },
  { id: "checkout", label: "Checkout" },
];

const searchFlow = [
  { icon: MessageSquare, title: "Storefront chat", detail: "Sends the buyer’s message, prior brief, and recent offer references.", connector: "Chat request" },
  { icon: Layers3, title: "Next.js chat API", detail: "Validates tool arguments and streams the brief, product cards, and reply.", connector: "Tool call" },
  { icon: Plug, title: "MCP catalog tools", detail: "Search for offers or refresh one listing and its selected offer.", connector: "Catalog query" },
  { icon: Database, title: "Supabase catalog", detail: "Ranks listings and checks each eligible offer against the brief." },
];

const exampleBrief = {
  query: "black leather biker jackets",
  exactQuantity: 30,
  grade: "A",
  unitMax: 17.99,
  shipTo: "GB",
};

const jacketListing = catalog.lots.find((lot) => lot.id === "demo-black-leather-biker-jackets-grade-a");

const currency = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

const catalogModel = [
  {
    name: "suppliers",
    relationship: "One supplier lists many lots",
    fields: ["id · primary key", "profile · JSONB"],
  },
  {
    name: "lots",
    relationship: "Each lot belongs to one supplier",
    fields: ["id · primary key", "supplier_id · foreign key", "status, published_at", "payload · JSONB", "searchable · generated tsvector"],
  },
  {
    name: "lot_embeddings",
    relationship: "A lot has up to one embedding",
    fields: ["lot_id · primary and foreign key", "source_hash", "embedding · vector(384)"],
  },
];

const checkoutFlow = [
  { icon: PackageCheck, title: "Select an offer", detail: "The detail panel fetches the listing and its selected offer so the buyer can review the current facts." },
  { icon: ShoppingBag, title: "Add to the in-chat cart", detail: "The session cart keeps a listing ID, offer ID, and bundle count for each line." },
  { icon: Check, title: "Build a fresh quote", detail: "The server looks up each offer again, checks stock, and calculates the GBP subtotal." },
];

export default function ArchitecturePage() {
  return (
    <article className="architecture-page">
      <div className="architecture-shell">
        <header className="architecture-topbar">
          <span>Fleek sourcing prototype</span>
          <Link href="/home"><ArrowLeft size={15} aria-hidden="true" /> Back to storefront</Link>
        </header>

        <div className="architecture-hero">
          <div>
            <p className="architecture-kicker">Technical walkthrough</p>
            <h1>From sourcing<br className="architecture-hero-break" /> brief to cart</h1>
            <p className="architecture-intro">How a reseller’s request becomes a shortlist of orderable offers, with the same price and quantity carried through to checkout.</p>
          </div>
          <aside className="architecture-catalog-summary" aria-label="Synthetic catalog size">
            <div className="architecture-catalog-label"><Database size={15} aria-hidden="true" /> Synthetic demo catalog</div>
            <dl>
              {catalogStats.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
          </aside>
        </div>

        <nav className="architecture-nav" aria-label="Walkthrough sections">
          {sections.map(({ id, label }) => <a key={id} href={"#" + id}>{label}</a>)}
        </nav>

        <section id="architecture" className="architecture-section" aria-labelledby="architecture-title">
          <h2 id="architecture-title">System architecture</h2>
          <p>The chat service coordinates the model and the catalog. Product cards come from structured tool results.</p>
          <figure className="architecture-panel">
            <figcaption>Request and response flow</figcaption>
            <ol className="architecture-flow">
              {searchFlow.map(({ icon: Icon, title, detail, connector }) => (
                <li className="architecture-flow-node" key={title}>
                  <Icon size={21} aria-hidden="true" />
                  <h3>{title}</h3>
                  <p>{detail}</p>
                  {connector && <span className="architecture-flow-edge"><span>{connector}</span><ArrowRight size={17} aria-hidden="true" /></span>}
                </li>
              ))}
            </ol>
            <div className="architecture-model-call">
              <ArrowUp size={15} aria-hidden="true" />
              <div><BrainCircuit size={18} aria-hidden="true" /><p><strong>OpenAI Responses API</strong> interprets the brief, requests tools, and writes the buyer-facing reply.</p></div>
            </div>
          </figure>
          <dl className="architecture-notes">
            <div><dt>Conversation context</dt><dd>The browser sends the recent messages and the validated brief with the next turn so refinements can carry earlier requirements forward.</dd></div>
            <div><dt>Catalog access</dt><dd>The chat API calls the MCP endpoint server-side. The same catalog tools can run locally or through the Alpic deployment.</dd></div>
          </dl>
        </section>

        <section id="retrieval" className="architecture-section" aria-labelledby="retrieval-title">
          <h2 id="retrieval-title">How retrieval works</h2>
          <p>Style is ranked. Buying requirements are enforced.</p>
          <div className="architecture-retrieval">
            <figure className="architecture-brief">
              <figcaption>Buyer brief</figcaption>
              <blockquote>“30 Grade A black leather biker jackets, under £18 per piece, shipped to the UK.”</blockquote>
              <ArrowDown size={20} className="architecture-brief-arrow" aria-hidden="true" />
              <div className="architecture-code">
                <p>search_bundles</p>
                <pre><code>{JSON.stringify(exampleBrief, null, 2)}</code></pre>
              </div>
              <p className="architecture-code-note">The price cap is inclusive. “Under £18” becomes £17.99.</p>
            </figure>
            <div className="architecture-retrieval-steps">
              <div>
                <h3>Match the style</h3>
                <p>A Supabase Edge Function embeds the style query with <code>gte-small</code>. Postgres ranks with <code>pgvector</code> cosine distance and keyword matches. Keyword search remains available if embeddings are unavailable.</p>
              </div>
              <div>
                <h3>Check the offer</h3>
                <p>Grade and destination apply to the listing. Piece count, unit price, total price, and available stock apply to the selected offer together.</p>
              </div>
              <div>
                <h3>Handle a miss</h3>
                <p>When no offer qualifies, the assistant asks which requirement the buyer would change. It keeps the existing brief until the buyer changes it.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="data-model" className="architecture-section" aria-labelledby="data-title">
          <h2 id="data-title">Catalog data model</h2>
          <p>A listing describes the bundle. An offer specifies the price, piece count, and stock the buyer can act on.</p>
          <figure className="architecture-panel">
            <figcaption>Postgres tables and relationships</figcaption>
            <ol className="architecture-entity-grid">
              {catalogModel.map(({ name, relationship, fields }, index) => (
                <li key={name} className="architecture-entity">
                  <div className="architecture-entity-top"><Database size={16} aria-hidden="true" /><code>{name}</code></div>
                  <p>{relationship}</p>
                  <ul>{fields.map((field) => <li key={field}><code>{field}</code></li>)}</ul>
                  {index < catalogModel.length - 1 && <span className="architecture-entity-edge" aria-hidden="true">{index === 0 ? "1 → N" : "1 → 0..1"}</span>}
                </li>
              ))}
            </ol>
            <div className="architecture-payload">
              <h3><Boxes size={17} aria-hidden="true" /> Inside <code>lots.payload</code></h3>
              <dl>
                <div><dt>Listing facts</dt><dd>Title, grade, descriptions, images, and shipping destinations.</dd></div>
                <div><dt><code>variants[]</code></dt><dd>Offer ID, piece count, unit price, total price, and available bundle count.</dd></div>
                <div><dt><code>composition[]</code></dt><dd>Category, brand, size, and grade breakdown of the base offer.</dd></div>
              </dl>
            </div>
          </figure>
          {jacketListing && (
            <figure className="architecture-offer-example">
              <Image src={jacketListing.image} alt={jacketListing.imageAlt} width={200} height={164} />
              <div>
                <figcaption>One listing, two offers</figcaption>
                <h3>{jacketListing.title}</h3>
                <ul>
                  {jacketListing.variants.map((offer) => {
                    const qualifies = jacketListing.grade === exampleBrief.grade && jacketListing.shipTo.includes(exampleBrief.shipTo)
                      && offer.quantity === exampleBrief.exactQuantity && offer.unit <= exampleBrief.unitMax && offer.stock > 0;
                    return (
                      <li key={offer.id}>
                        <div><strong>{offer.quantity} pieces</strong><span>{currency.format(offer.unit)} / piece · {currency.format(offer.price)} total</span></div>
                        <span className={qualifies ? "architecture-matches" : "architecture-outside"}>
                          {qualifies ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
                          {qualifies ? "Fits the brief" : "Outside the brief"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <p>Checkout can quote the 30-piece offer. The itemised breakdown describes the 20-piece base offer.</p>
              </div>
            </figure>
          )}
        </section>

        <section id="checkout" className="architecture-section" aria-labelledby="checkout-title">
          <h2 id="checkout-title">Checkout handoff</h2>
          <p>The buyer chooses the offer. The checkout preview builds a fresh quote from the catalog.</p>
          <ol className="architecture-checkout">
            {checkoutFlow.map(({ icon: Icon, title, detail }) => (
              <li key={title}><Icon size={23} aria-hidden="true" /><h3>{title}</h3><p>{detail}</p></li>
            ))}
          </ol>
          <p className="architecture-checkout-caption">The final screen is a mock quote using synthetic stock. It shows the validated bundle quantity and subtotal.</p>
        </section>

        <aside className="architecture-evaluation" aria-labelledby="evaluation-title">
          <h2 id="evaluation-title">What I’d test with a live catalog</h2>
          <p>The prototype uses exact vector scoring over the sample catalog. A pilot would compare hybrid retrieval with keyword search on labelled buyer briefs and measure how quickly buyers reach an eligible offer.</p>
          <ul><li>Eligibility accuracy</li><li>Relevance in the top results</li><li>Search latency</li></ul>
        </aside>
      </div>
    </article>
  );
}
