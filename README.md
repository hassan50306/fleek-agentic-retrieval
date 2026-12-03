# Fleek Agentic Retrieval

A prototype based on Fleek's public marketplace. The homepage reproduces the public marketplace layout. The demo storefront adds a synthetic wholesale catalog for search and sourcing experiments.

## Run locally

Node 24 and npm are required.

```sh
npm ci
npm run dev -- --port 3011
```

- [Marketplace home](http://127.0.0.1:3011/)
- [Technical walkthrough](http://127.0.0.1:3011/architecture)
- [Browse the demo catalog](http://127.0.0.1:3011/search)
- [Jacket discovery](http://127.0.0.1:3011/discover/jackets)
- [Search for leather jackets](http://127.0.0.1:3011/search?q=leather+jackets)

## Catalog data

`data/catalog.json` is the source for both local preview and the Supabase seed. It contains 96 lots, 142 bundle offers, and 12 suppliers. It includes synthetic supplier profiles, listings, orderable quantities and prices, grade mixes, shipping destinations, inventory state, and composition entries. Composition entries keep brand, garment type, materials, size, color, and condition tied to the same part of a lot. The listing description follows the public catalog's seller style. The separately stored `searchText` contains descriptive attributes for later embedding. Keep live offer constraints such as price and stock in structured fields when adding semantic retrieval.

Images in `public/catalog` are illustrative photos generated with the built-in image tool, then compressed as WebP. Each product family shares one illustration. The inputs specified overhead wholesale seller photos of small groups of vintage garments on a neutral floor, with separate groups for outerwear, denim and workwear, tops and knits, and dresses, accessories and mixed lots. The app serves the photos as static files. Supabase stores their paths in the catalog.

The local cart is a browser-session preview. Select a card to see its exact offer inside the chat. Add the offer there and choose Checkout from the in-chat cart. The mock checkout rechecks offer quantities and prices against the catalog and shows a GBP subtotal. The preview uses synthetic stock and involves no payment or order.

## Supabase

1. Apply the migration under `supabase/migrations` to the dedicated project.
2. Generate seed SQL with `node scripts/seed-catalog.mjs > /tmp/fleek-catalog-seed.sql` and apply it once using your database connection or the SQL editor. Reapplying it updates the same catalog IDs.
3. Copy `.env.example` to `.env.local`. Set the new project's URL and publishable key, then restart the dev server.

If you already use the Supabase CLI, steps 1 and 2 can run together:

```sh
node scripts/seed-catalog.mjs > supabase/seed.sql
supabase link --project-ref <project-ref>
supabase db push --include-seed
```

Leaving both variables empty uses the bundled catalog and needs no service credentials. With both set, the server queries Supabase directly. Search returns compact cards in 24-listing pages and fetches a full listing only for its detail page. The migration adds an index for keyword search. Hosted pages use the same seed data and static images.


## Fleek assistant

Select the Fleek logo at the bottom center to expand the input, then press Enter to open the chat and send your request. Try asking for 30 black leather biker jackets, Grade A only, under £18 per piece, shipped to the UK. You can refine the brief in the same chat or open a card to see the exact offer.

The Next.js chat route uses the OpenAI Responses API and calls the read-only MCP tools `search_bundles` and `get_bundle_details`. Supabase checks quantity, stock, price, grade, and destination on the same offer. The header search uses the indexed keyword catalog.

Set `OPENAI_API_KEY` and a random `FLEEK_MCP_TOKEN` in `.env.local`. The chat uses the storefront's local `/mcp` route at `http://127.0.0.1:3011/mcp` by default. Set `FLEEK_MCP_URL` to use a different port or an Alpic HTTPS endpoint. The MCP server and storefront need the same bearer token. For a standalone server, `npm run start:mcp` serves `/mcp` on port `3012` and binds to loopback unless `FLEEK_MCP_HOST` is set.

MCP clients can use `add_to_cart` to set the quantity of an exact offer and return a cart snapshot. Pass that snapshot to `checkout` to get a link to the mock storefront checkout. The snapshot contains only listing IDs, offer IDs, and quantities. For hosted MCP servers, set `FLEEK_STOREFRONT_URL` to the storefront’s HTTPS origin.

### Semantic index

Keep `FLEEK_EMBED_TOKEN` in Supabase function secrets and in the app's untracked environment only if using the embedding function. Apply the semantic-search migration, deploy `fleek-embed`, then run `node --env-file=.env.local scripts/seed-catalog-embeddings.mjs > /tmp/fleek-embeddings.sql`. Apply the generated SQL after the catalog seed. Regenerate vectors when listing search text changes.

## Deploy to Fly.io

The Fly configuration runs a standalone Next.js build on one auto-stopping Machine in London. The technical walkthrough at `/architecture` serves as the HTTP health check.

Set `OPENAI_API_KEY`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `FLEEK_MCP_URL`, and `FLEEK_MCP_TOKEN` as Fly runtime secrets. Point `FLEEK_MCP_URL` at the hosted Alpic MCP endpoint. The deployed app uses a process-local hourly chat limit configured in `fly.toml`.

```sh
fly apps create fleek-agentic-retrieval --org personal
fly deploy --remote-only --ha=false
```

The Docker image excludes local environment files. The checkout preview reads prices and stock from the configured catalog at request time.

## Public references

- [Fleek home](https://www.joinfleek.com/home)
- [Example representative bundle](https://www.joinfleek.com/products/mix-hoodies-bundle)
- [Fleek's supplier listing guide](https://support.joinfleek.com/hc/en-us/articles/42543042225307-Product-Listing-A-Complete-Guide-for-Suppliers)
