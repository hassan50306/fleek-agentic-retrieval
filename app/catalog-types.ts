export type CatalogGrade = "A" | "B" | "C" | "A/B" | "B/C" | "A/B/C" | "New With Tags" | "New Without Tags";
export type CatalogDepartment = "Men" | "Women" | "Unisex" | "Kids";
export type CatalogBundleType = "Exact" | "Representative" | "Handpick";
export type CatalogStatus = "active" | "sold_out" | "inactive";

export type CatalogSupplier = {
  id: string;
  name: string;
  country: string;
  city: string;
  rating: number;
  shipsTo: string[];
};

export type CatalogVariant = {
  id: string;
  quantity: number;
  price: number;
  unit: number;
  was?: number;
  stock: number;
};

export type CatalogComposition = {
  category: string;
  brand: string;
  quantity: number;
  grade: CatalogGrade;
  sizes: string[];
  materials: string[];
  colors: string[];
  styles: string[];
  eras: string[];
  description: string;
};

export type CatalogLot = {
  id: string;
  title: string;
  image: string;
  images: string[];
  imageAlt: string;
  imageProvenance: "illustrative";
  provenance: "synthetic";
  category: string;
  categories: string[];
  department: CatalogDepartment;
  bundleType: CatalogBundleType;
  description: string;
  condition: string;
  quantity: number;
  grade: CatalogGrade;
  gradeMix: Partial<Record<CatalogGrade, number>>;
  brands: string[];
  supplier: string;
  supplierId: string;
  rating: number;
  size: string;
  sizes: string[];
  materials: string[];
  colors: string[];
  styles: string[];
  eras: string[];
  price: number;
  unit: number;
  currency: "GBP";
  was?: number;
  discount?: number;
  choice?: boolean;
  variants: CatalogVariant[];
  composition: CatalogComposition[];
  status: CatalogStatus;
  shipTo: string[];
  shippingIncluded: boolean;
  createdAt: string;
  publishedAt: string | null;
  searchText: string;
};

export type CatalogData = {
  suppliers: CatalogSupplier[];
  lots: CatalogLot[];
};
