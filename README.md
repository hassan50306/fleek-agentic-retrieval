# Fleek Agentic Retrieval

Lotroom is an independent portfolio prototype for browsing wholesale secondhand bundles. It uses an original storefront design, fictional suppliers and inventory, and generated catalog photography.

## Run locally

Use Node 24 and npm.

```sh
npm ci
npm run dev
```

Open [the local storefront](http://localhost:3000). Use `npm run typecheck` for the TypeScript check and `npm run build` for a production build.

## What the storefront supports

- Browse bundles by category and compare the price per piece with the lot price.
- Search the sample catalog by keyword and filter by grade, listing type, price, quantity, and availability.
- Review listing details and keep a shortlist for the current session.

The catalog lives in `app/catalog.ts`. Search runs in the browser over the fixtures. The app requires no credentials.

## Product references and assets

The workflow draws on Fleek’s public [catalog](https://www.joinfleek.com/discover/jackets), [lot detail](https://www.joinfleek.com/products/workwear-jackets-6), and [supplier listing guide](https://support.joinfleek.com/hc/en-us/articles/42543042225307-Product-Listing-A-Complete-Guide-for-Suppliers).

`public/catalog-sheet.webp` is an original ImageGen contact sheet. The brief asked for logo-free overhead studio photos of washed-black workwear jackets, indigo jeans, grey sweatshirts, tan chore jackets, navy jerseys, and olive overshirts in a three-by-two grid.
