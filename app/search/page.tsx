import { FleekCatalog } from "../fleek-catalog";

export default async function SearchPage({ searchParams }: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";
  return <FleekCatalog query={query} mode="search" />;
}
