import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getCatalogLot } from "../../catalog-store";
import { listings } from "../../fleek-data";
import { ProductDetail } from "../../product-detail";

type Props = { params: Promise<{ id: string }> };

const getLot = cache(async (id: string) => listings.find((item) => item.id === id) ?? getCatalogLot(id));

export function generateStaticParams() {
  return listings.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const lot = await getLot(id);
  return lot ? { title: `${lot.title} | Fleek` } : {};
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const lot = await getLot(id);
  if (!lot) notFound();
  return <ProductDetail lot={lot} />;
}
