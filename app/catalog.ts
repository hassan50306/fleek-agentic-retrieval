export const categories = [
  "All",
  "Outerwear",
  "Denim",
  "Sweatshirts",
  "Sportswear",
  "Shirts",
] as const;

export type Category = (typeof categories)[number];
export type Grade = "A" | "B" | "A/B";
export type ListingType = "Exact" | "Representative";
export type SortOrder = "featured" | "price-asc" | "price-desc" | "quantity";

export type Lot = {
  id: string;
  title: string;
  category: Exclude<Category, "All">;
  supplier: string;
  origin: string;
  description: string;
  imageIndex: number;
  pieces: number;
  pricePerPiece: number;
  grade: Grade;
  listingType: ListingType;
  inStock: boolean;
  tags: string[];
};

export const lots: Lot[] = [
  {
    id: "washed-black-workwear",
    title: "Washed Black Workwear Jackets",
    category: "Outerwear",
    supplier: "Sample Supplier 01",
    origin: "Manchester, UK",
    description:
      "Faded black canvas work jackets with contrast collars, front pockets, and a mix of boxy and straight fits. The sample photos show the range of washes.",
    imageIndex: 0,
    pieces: 30,
    pricePerPiece: 16.5,
    grade: "A",
    listingType: "Representative",
    inStock: true,
    tags: ["duck canvas", "black", "workwear", "Detroit style", "jackets"],
  },
  {
    id: "indigo-straight-leg-denim",
    title: "Indigo Straight-Leg Denim",
    category: "Denim",
    supplier: "Sample Supplier 02",
    origin: "Lyon, France",
    description:
      "A lot of straight-leg jeans in mid and dark indigo, with five-pocket construction and a mix of waist sizes.",
    imageIndex: 1,
    pieces: 24,
    pricePerPiece: 11.75,
    grade: "A/B",
    listingType: "Exact",
    inStock: true,
    tags: ["blue", "jeans", "cotton", "five pocket", "mid wash"],
  },
  {
    id: "heather-grey-crewnecks",
    title: "Heather Grey Crewneck Sweatshirts",
    category: "Sweatshirts",
    supplier: "Sample Supplier 03",
    origin: "Leeds, UK",
    description:
      "A vintage fleece lot in light and mid grey. Includes plain cotton blend crewnecks with ribbed cuffs and hems.",
    imageIndex: 2,
    pieces: 40,
    pricePerPiece: 7.25,
    grade: "A",
    listingType: "Representative",
    inStock: true,
    tags: ["gray", "fleece", "crewnecks", "basics", "cotton"],
  },
  {
    id: "tobacco-canvas-chore-coats",
    title: "Tobacco Canvas Chore Coats",
    category: "Outerwear",
    supplier: "Sample Supplier 04",
    origin: "Bristol, UK",
    description:
      "Brown and tan button-front canvas coats with patch pockets. The pieces have minor surface wear typical of washed workwear.",
    imageIndex: 3,
    pieces: 18,
    pricePerPiece: 18,
    grade: "A/B",
    listingType: "Exact",
    inStock: true,
    tags: ["brown", "tan", "earth tones", "jackets", "workwear", "canvas"],
  },
  {
    id: "navy-football-jerseys",
    title: "Navy Football Jerseys",
    category: "Sportswear",
    supplier: "Sample Supplier 05",
    origin: "Rotterdam, Netherlands",
    description:
      "A sample assortment of navy football tops with contrast trim and breathable mesh. Designs and sizes vary across pieces.",
    imageIndex: 4,
    pieces: 35,
    pricePerPiece: 8.5,
    grade: "B",
    listingType: "Representative",
    inStock: true,
    tags: ["sportswear", "soccer", "mesh", "navy", "jerseys"],
  },
  {
    id: "olive-utility-overshirts",
    title: "Olive Utility Overshirts",
    category: "Shirts",
    supplier: "Sample Supplier 06",
    origin: "Hamburg, Germany",
    description:
      "Olive green cotton overshirts in twill, with button cuffs and chest pockets. This lot includes several lengths and sizes.",
    imageIndex: 5,
    pieces: 20,
    pricePerPiece: 12.25,
    grade: "A",
    listingType: "Exact",
    inStock: true,
    tags: ["olive", "khaki", "military", "cotton twill", "workwear"],
  },
  {
    id: "faded-black-canvas-jackets",
    title: "Faded Black Canvas Jackets",
    category: "Outerwear",
    supplier: "Sample Supplier 01",
    origin: "Manchester, UK",
    description:
      "A small run of black canvas work jackets with strong fading and visible wear on some cuffs.",
    imageIndex: 0,
    pieces: 12,
    pricePerPiece: 13,
    grade: "B",
    listingType: "Exact",
    inStock: false,
    tags: ["washed black", "workwear", "duck canvas", "jackets"],
  },
  {
    id: "dark-indigo-relaxed-fit-jeans",
    title: "Dark Indigo Relaxed-Fit Jeans",
    category: "Denim",
    supplier: "Sample Supplier 02",
    origin: "Lyon, France",
    description:
      "Relaxed-fit jeans in a deep blue wash. The lot includes roomy legs and regular and longer inseams.",
    imageIndex: 1,
    pieces: 30,
    pricePerPiece: 13.5,
    grade: "A",
    listingType: "Representative",
    inStock: true,
    tags: ["dark blue", "jeans", "loose fit", "cotton"],
  },
  {
    id: "grey-college-fleece",
    title: "Grey College-Style Fleece",
    category: "Sweatshirts",
    supplier: "Sample Supplier 03",
    origin: "Leeds, UK",
    description:
      "Boxy grey sweatshirts with soft fleece interiors. This assortment shows light pilling on some pieces.",
    imageIndex: 2,
    pieces: 50,
    pricePerPiece: 5.75,
    grade: "B",
    listingType: "Representative",
    inStock: true,
    tags: ["gray", "crewnecks", "fleece", "varsity", "boxy"],
  },
  {
    id: "olive-twill-field-shirts",
    title: "Olive Twill Field Shirts",
    category: "Shirts",
    supplier: "Sample Supplier 06",
    origin: "Hamburg, Germany",
    description:
      "Worn olive field shirts with patch pockets. Typical wear includes fading at seams and softening of the fabric.",
    imageIndex: 5,
    pieces: 25,
    pricePerPiece: 9.25,
    grade: "A/B",
    listingType: "Representative",
    inStock: false,
    tags: ["olive", "green", "military", "cotton twill", "overshirts"],
  },
];

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});

export function formatPrice(amount: number): string {
  return gbp.format(amount);
}

type SearchOptions = {
  query: string;
  category: Category;
  grades: Grade[];
  listingTypes: ListingType[];
  maxPrice: number | null;
  minPieces: number | null;
  inStock: boolean;
  sort: SortOrder;
};

function tokens(text: string): string[] {
  return text
    .normalize("NFKD")
    .replace(/\p{Mark}/gu, "")
    .toLowerCase()
    .match(/[\p{Letter}\p{Number}]+/gu) ?? [];
}

export function findLots(source: Lot[], options: SearchOptions): Lot[] {
  const query = tokens(options.query);
  const result = source.filter((lot) => {
    if (options.category !== "All" && lot.category !== options.category) {
      return false;
    }
    if (options.grades.length && !options.grades.includes(lot.grade)) {
      return false;
    }
    if (options.listingTypes.length && !options.listingTypes.includes(lot.listingType)) {
      return false;
    }
    if (options.maxPrice !== null && lot.pricePerPiece > options.maxPrice) {
      return false;
    }
    if (options.minPieces !== null && lot.pieces < options.minPieces) {
      return false;
    }
    if (options.inStock && !lot.inStock) {
      return false;
    }

    const searchable = new Set(tokens([
      lot.title,
      lot.category,
      lot.description,
      lot.supplier,
      lot.origin,
      ...lot.tags,
    ].join(" ")));

    return query.every((term) => searchable.has(term));
  });

  switch (options.sort) {
    case "price-asc":
      return result.sort((first, second) => first.pricePerPiece - second.pricePerPiece);
    case "price-desc":
      return result.sort((first, second) => second.pricePerPiece - first.pricePerPiece);
    case "quantity":
      return result.sort((first, second) => second.pieces - first.pieces);
    default:
      return result;
  }
}
