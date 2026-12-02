import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { listings } from "../../fleek-data";
import { ProductDetail } from "../../product-detail";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return listings.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const lot = listings.find((item) => item.id === id);
  return lot ? { title: `${lot.title} | Fleek` } : {};
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const lot = listings.find((item) => item.id === id);
  if (!lot) notFound();
  return <ProductDetail lot={lot} />;
}
