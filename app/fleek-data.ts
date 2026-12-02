// Public catalog snapshot for the local marketplace prototype.
export type FleekLot = {
  id: string;
  title: string;
  image: string;
  price: number;
  was?: number;
  unit: number;
  choice?: boolean;
  discount?: number;
  rating?: number;
  quantity?: number;
  grade?: string;
  bundleType?: "Exact" | "Representative" | "Handpick";
  department?: string;
  brands?: string[];
  supplier?: string;
  supplierImage?: string;
  images?: string[];
  description?: string;
  size?: string;
  video?: string;
  poster?: string;
  variants?: { quantity: number; price: number; was?: number; unit: number }[];
};

export const listings: FleekLot[] = [
  {
    "id": "9663155896558",
    "title": "Mix Branded Harrigton Jackets",
    "price": 560.1,
    "unit": 37.34,
    "quantity": 15,
    "was": 935.1,
    "choice": true,
    "rating": 4.8,
    "image": "/fleek/lot-9663155896558.jpg",
    "grade": "A/B",
    "bundleType": "Representative",
    "department": "Unisex",
    "brands": [
      "Polo Ralph Lauren",
      "Nautica",
      "Tommy",
      "Burberry",
      "Chap's",
      "Brand X"
    ],
    "supplier": "The Vintage Room",
    "supplierImage": "/fleek/pdp-vintage-room.jpg",
    "images": [
      "/fleek/pdp-harrington-poster.jpg"
    ],
    "poster": "/fleek/pdp-harrington-poster.jpg",
    "video": "/fleek/pdp-harrington-clip.mp4",
    "description": "A collection of branded outerwear featuring jackets, windbreakers, quilted coats, and puffers. Includes pieces from Polo Ralph Lauren, Tommy Hilfiger, Nautica, Burberry, and Pendleton in various solid colors and pattern designs. These jackets include puffers and other jackets also.",
    "size": "XS-XXL",
    "variants": [
      {
        "quantity": 15,
        "price": 560.1,
        "unit": 37.34,
        "was": 935.1
      },
      {
        "quantity": 25,
        "price": 913.0,
        "unit": 36.52,
        "was": 1538.0
      },
      {
        "quantity": 50,
        "price": 1805.0,
        "unit": 36.1,
        "was": 3055.0
      }
    ]
  },
  {
    "id": "9532091105518",
    "title": "Montbell Puffer Jackets",
    "price": 485.8,
    "unit": 48.58,
    "quantity": 10,
    "was": 980.8,
    "choice": true,
    "rating": 4.6,
    "image": "/fleek/lot-9532091105518.jpg"
  },
  {
    "id": "9477331091694",
    "title": "Canada Goose Jackets",
    "price": 1002.96,
    "unit": 83.58,
    "quantity": 12,
    "was": 2154.96,
    "choice": true,
    "rating": 4.6,
    "image": "/fleek/lot-9477331091694.jpg"
  },
  {
    "id": "8923635777774",
    "title": "The North Face Fleece Jackets",
    "price": 95.6,
    "unit": 19.12,
    "quantity": 5,
    "was": 103.1,
    "choice": true,
    "rating": 4.6,
    "image": "/fleek/lot-8923635777774.jpg"
  },
  {
    "id": "9535403983086",
    "title": "Tommy Hilfiger Puffer Jackets",
    "price": 320.13,
    "unit": 35.57,
    "quantity": 9,
    "was": 343.98,
    "discount": 6,
    "rating": 5.0,
    "image": "/fleek/lot-9535403983086.jpg"
  },
  {
    "id": "9535408373998",
    "title": "Nike Puffer Jackets",
    "price": 489.9,
    "unit": 32.66,
    "quantity": 15,
    "was": 529.65,
    "discount": 7,
    "rating": 5.0,
    "image": "/fleek/lot-9535408373998.jpg"
  },
  {
    "id": "9612783321326",
    "title": "The North Face Puffer Jackets",
    "price": 744.96,
    "unit": 46.56,
    "quantity": 16,
    "was": 836.16,
    "discount": 10,
    "rating": 5.0,
    "image": "/fleek/lot-9612783321326.jpg"
  },
  {
    "id": "9593013567726",
    "title": "The North Face Puffer Jackets",
    "price": 688.64,
    "unit": 43.04,
    "quantity": 16,
    "was": 765.44,
    "discount": 10,
    "rating": 5.0,
    "image": "/fleek/lot-9593013567726.jpg"
  },
  {
    "id": "9654362505454",
    "title": "The North Face Polo Ralph Lauren Puffer Jackets",
    "price": 635.96,
    "unit": 48.92,
    "quantity": 13,
    "was": 706.16,
    "discount": 9,
    "rating": 5.0,
    "image": "/fleek/lot-9654362505454.jpg"
  },
  {
    "id": "9647616327918",
    "title": "Moncler Puffer Jackets Vests and Coats",
    "price": 952.08,
    "unit": 79.34,
    "quantity": 12,
    "was": 1078.08,
    "discount": 11,
    "rating": 5.0,
    "image": "/fleek/lot-9647616327918.jpg"
  },
  {
    "id": "9647220130030",
    "title": "Canada Goose Parkas and Puffer Jackets",
    "price": 991.44,
    "unit": 82.62,
    "quantity": 12,
    "was": 1112.04,
    "discount": 10,
    "rating": 5.0,
    "image": "/fleek/lot-9647220130030.jpg"
  },
  {
    "id": "9612785090798",
    "title": "The North Face Puffer Jackets and Vests",
    "price": 779.68,
    "unit": 48.73,
    "quantity": 16,
    "was": 868.48,
    "discount": 10,
    "rating": 5.0,
    "image": "/fleek/lot-9612785090798.jpg"
  },
  {
    "id": "9668434886894",
    "title": "Leather Jackets and Suede Jackets",
    "price": 998.7,
    "unit": 33.29,
    "quantity": 30,
    "rating": 5.0,
    "image": "/fleek/lot-9668434886894.jpg"
  },
  {
    "id": "9682550849774",
    "title": "Puffer Jackets and Hooded Jackets",
    "price": 206.04,
    "unit": 34.34,
    "quantity": 6,
    "was": 266.04,
    "discount": 22,
    "rating": 5.0,
    "image": "/fleek/lot-9682550849774.jpg"
  },
  {
    "id": "9670157435118",
    "title": "Leather Jackets",
    "price": 162.64,
    "unit": 20.33,
    "quantity": 8,
    "was": 307.76,
    "discount": 47,
    "rating": 5.0,
    "image": "/fleek/lot-9670157435118.jpg"
  },
  {
    "id": "9649848713454",
    "title": "Denim Jackets and Corduroy Jacket",
    "price": 161.0,
    "unit": 16.1,
    "quantity": 10,
    "was": 297.0,
    "discount": 45,
    "rating": 5.0,
    "image": "/fleek/lot-9649848713454.jpg"
  },
  {
    "id": "9678588051694",
    "title": "Lululemon Jackets",
    "price": 114.94,
    "unit": 16.42,
    "quantity": 7,
    "rating": 5.0,
    "image": "/fleek/lot-9678588051694.jpg"
  },
  {
    "id": "9674935763182",
    "title": "Hollister Jackets",
    "price": 729.96,
    "unit": 26.07,
    "quantity": 28,
    "rating": 5.0,
    "image": "/fleek/lot-9674935763182.jpg"
  },
  {
    "id": "9663650791662",
    "title": "Y2K Jacket",
    "price": 289.04,
    "unit": 36.13,
    "quantity": 8,
    "rating": 5.0,
    "image": "/fleek/lot-9663650791662.jpg"
  },
  {
    "id": "9685621997806",
    "title": "Hollister Aeropostale Puffer Jackets",
    "price": 221.04,
    "unit": 36.84,
    "quantity": 6,
    "rating": 5.0,
    "image": "/fleek/lot-9685621997806.jpg"
  }
];
