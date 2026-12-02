import { CatalogPage } from "../catalog-page";
import type { CatalogSearchParams } from "../catalog-navigation";

export default async function SearchPage({ searchParams }: { searchParams: Promise<CatalogSearchParams> }) {
  return <CatalogPage path="/search" mode="search" params={await searchParams} />;
}
