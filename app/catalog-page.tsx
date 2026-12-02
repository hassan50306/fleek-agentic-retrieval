import { redirect } from "next/navigation";
import { catalogHref, parseCatalogRequest, type CatalogSearchParams } from "./catalog-navigation";
import { catalogPageSize, searchCatalog } from "./catalog-store";
import { FleekCatalog } from "./fleek-catalog";

export async function CatalogPage({ path, mode, query: routeQuery, params }: {
  path: string;
  mode: "search" | "discover";
  query?: string;
  params: CatalogSearchParams;
}) {
  const { query: searchQuery, page, filters } = parseCatalogRequest(params);
  const query = routeQuery ?? searchQuery;
  const current = catalogHref(path, query, filters, page);
  const results = await searchCatalog({ query, page, filters });

  if (!results.items.length && page > 1) {
    const lastPage = Math.max(1, Math.ceil(results.total / catalogPageSize));
    redirect(catalogHref(path, query, filters, lastPage));
  }

  return <FleekCatalog key={current} {...results} {...{ path, mode, query, page, filters }} />;
}
