# Fleek Agentic Retrieval

A private, local UI prototype based on Fleek’s public marketplace as observed on December 2, 2026. It reproduces the visual layouts of the public homepage through its app-download section and footer, plus jacket discovery, search and product-detail screens using Fleek’s public brand assets, fonts and a small catalog snapshot.

## Run locally

Node 24 and npm are required.

```sh
npm ci
npm run dev -- --port 3011
```

- [Marketplace home](http://127.0.0.1:3011/)
- [Jacket discovery](http://127.0.0.1:3011/discover/jackets)
- [Jacket search](http://127.0.0.1:3011/search?q=jackets)
- [Sample listing](http://127.0.0.1:3011/products/9663155896558)

Search and structured filters operate on the public sample records in `app/fleek-data.ts`. The cart is a browser-session preview. Pricing and inventory are captured values. Sign-in, messaging, and commerce take place on the official site.

## Public references

- [Fleek home](https://www.joinfleek.com/home)
- [Jacket discovery](https://www.joinfleek.com/discover/jackets)
- [Jacket search](https://www.joinfleek.com/search?q=jackets)
- [Sample listing](https://www.joinfleek.com/products/9663155896558)
