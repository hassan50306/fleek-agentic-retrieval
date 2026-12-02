# Fleek Agentic Retrieval

A private, local prototype based on Fleek's public marketplace. The homepage reproduces the public marketplace layout. The demo storefront adds a synthetic wholesale catalog for search and sourcing experiments.

## Run locally

Node 24 and npm are required.

```sh
npm ci
npm run dev -- --port 3011
```

- [Marketplace home](http://127.0.0.1:3011/)
- [Browse the demo catalog](http://127.0.0.1:3011/search)
- [Jacket discovery](http://127.0.0.1:3011/discover/jackets)
- [Search for leather jackets](http://127.0.0.1:3011/search?q=leather+jackets)

## Catalog data

`data/catalog.json` is the source for both local preview and the Supabase seed. It contains 96 lots, 142 bundle offers, and 12 suppliers. It includes synthetic supplier profiles, listings, orderable quantities and prices, grade mixes, shipping destinations, inventory state, and composition entries. Composition entries keep brand, garment type, materials, size, color, and condition tied to the same part of a lot. The listing description follows the public catalog's seller style. The separately stored `searchText` contains descriptive attributes for later embedding. Keep live offer constraints such as price and stock in structured fields when adding semantic retrieval.

Images in `public/catalog` are illustrative photos generated with the built-in image tool, then compressed as WebP. Each product family shares one illustration. The inputs specified overhead wholesale seller photos of small groups of vintage garments on a neutral floor, with separate groups for outerwear, denim and workwear, tops and knits, and dresses, accessories and mixed lots. The app serves the photos as static files. Supabase stores their paths in the catalog.

The local cart is a browser-session preview. Demo offers and stock are fictional. Original captured listings are separate from the demo catalog.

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

Leaving both variables empty uses the bundled catalog and needs no service credentials. With both set, the server queries Supabase directly. Search returns compact cards in 24-listing pages and fetches a full listing only for its detail page. The migration adds an index for keyword search. Hosted pages use the same seed data and static images; generated embeddings are a separate next step.

## Public references

- [Fleek home](https://www.joinfleek.com/home)
- [Example representative bundle](https://www.joinfleek.com/products/mix-hoodies-bundle)
- [Fleek's supplier listing guide](https://support.joinfleek.com/hc/en-us/articles/42543042225307-Product-Listing-A-Complete-Guide-for-Suppliers)
