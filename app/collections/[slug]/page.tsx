import { CatalogPage } from "../../catalog-page";
import type { CatalogSearchParams } from "../../catalog-navigation";

export default async function CollectionPage({ params, searchParams }: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<CatalogSearchParams>;
}) {
  const { slug } = await params;
  return <CatalogPage
    path={`/collections/${encodeURIComponent(slug)}`}
    mode="discover"
    query={slug.replaceAll("-", " ")}
    params={await searchParams}
  />;
}
