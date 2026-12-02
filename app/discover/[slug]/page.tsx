import { FleekCatalog } from "../../fleek-catalog";

export default async function DiscoverPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <FleekCatalog query={slug.replaceAll("-", " ")} mode="discover" />;
}
