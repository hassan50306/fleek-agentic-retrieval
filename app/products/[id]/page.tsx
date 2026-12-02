import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getCatalogLot } from "../../catalog-store";
import { listings } from "../../fleek-data";
import { ProductDetail } from "../../product-detail";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ offer?: string | string[] }>;
};

const getLot = cache(async (id: string) => listings.find((item) => item.id === id) ?? getCatalogLot(id));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const lot = await getLot(id);
  return lot ? { title: `${lot.title} | Fleek` } : {};
}

export default async function ProductPage({ params, searchParams }: Props) {
  const [{ id }, { offer }] = await Promise.all([params, searchParams]);
  const lot = await getLot(id);
  if (!lot) notFound();
  const selectedOfferId = typeof offer === "string" && "provenance" in lot && lot.status === "active"
    ? lot.variants.find((variant) => variant.id === offer && variant.stock > 0)?.id
    : undefined;

  return <ProductDetail key={selectedOfferId ?? lot.id} lot={lot} initialOfferId={selectedOfferId} />;
}
