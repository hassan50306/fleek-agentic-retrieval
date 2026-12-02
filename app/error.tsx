"use client";

import { useRouter } from "next/navigation";

export default function MarketplaceError({ reset }: { reset: () => void }) {
  const router = useRouter();

  function retry() {
    router.refresh();
    reset();
  }

  return (
    <section className="market-catalog catalog-empty">
      <h1>Could not load this page</h1>
      <p>Try again to reload the catalog.</p>
      <button type="button" onClick={retry}>Try again</button>
    </section>
  );
}
