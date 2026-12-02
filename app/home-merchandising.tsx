import Link from "next/link";
import { listings } from "./fleek-data";
import "./home-merchandising.css";

const fleek = "https://www.joinfleek.com";
const saleCollection = `${fleek}/collections/fleeky-friday-sale-2026`;
const localListingIds = new Set(listings.map(({ id }) => id));

type SaleLot = {
  id: string;
  name: string;
  image: string;
  promotion: string;
  price: string;
  unitPrice: string;
};

type Supplier = {
  id: string;
  name: string;
  image: string;
  score: number;
  detail: string;
};

const saleLots: SaleLot[] = [
  {
    "id": "9477331091694",
    "name": "Canada Goose Jackets",
    "image": "home-merch-lot-9477331091694.webp",
    "promotion": "53% Discount",
    "price": "£1003",
    "unitPrice": "£83.58/pc"
  },
  {
    "id": "8980008501486",
    "name": "Y2K Embroidered Flared & Bootcut Jeans",
    "image": "home-merch-lot-8980008501486.webp",
    "promotion": "20% Discount",
    "price": "£228",
    "unitPrice": "£11.42/pc"
  },
  {
    "id": "9560382472430",
    "name": "Ralph Lauren Cable knit Sweaters",
    "image": "home-merch-lot-9560382472430.webp",
    "promotion": "44% Discount",
    "price": "£489",
    "unitPrice": "£19.55/pc"
  },
  {
    "id": "9469660823790",
    "name": "CR2126  UPCYCLED CARHARTT DENIM CONTRAST COLLAR ZIP JACKET",
    "image": "home-merch-lot-9469660823790.webp",
    "promotion": "11% Discount",
    "price": "£476",
    "unitPrice": "£19.02/pc"
  },
  {
    "id": "9401999950062",
    "name": "christmas sweaters — novelty & festive knits - fast delivery",
    "image": "home-merch-lot-9401999950062.webp",
    "promotion": "15% Discount",
    "price": "£183",
    "unitPrice": "£6.09/pc"
  },
  {
    "id": "9532091105518",
    "name": "Montbell Puffer Jackets",
    "image": "home-merch-lot-9532091105518.webp",
    "promotion": "50% Discount",
    "price": "£486",
    "unitPrice": "£48.58/pc"
  },
  {
    "id": "9560527175918",
    "name": "Tommy Hilfiger Sweaters (Mixed Styles)",
    "image": "home-merch-lot-9560527175918.webp",
    "promotion": "28% Discount",
    "price": "£192",
    "unitPrice": "£7.70/pc"
  },
  {
    "id": "9626211090670",
    "name": "Polo Ralph Lauren Men Polo Shirts",
    "image": "home-merch-lot-9626211090670.webp",
    "promotion": "30% Discount",
    "price": "£211",
    "unitPrice": "£10.54/pc"
  },
  {
    "id": "9507644899566",
    "name": "upcycled autentic nike sweatshirt",
    "image": "home-merch-lot-9507644899566.webp",
    "promotion": "20% Discount",
    "price": "£158",
    "unitPrice": "£15.78/pc"
  },
  {
    "id": "9650109317358",
    "name": "CR02447 Upcycled Carhartt-Style Corduroy Collar Workwear Jackets",
    "image": "home-merch-lot-9650109317358.webp",
    "promotion": "6% Discount",
    "price": "£624",
    "unitPrice": "£24.94/pc"
  }
];

const topSuppliers: Supplier[] = [
  {
    "id": "vintage-voyage",
    "name": "Vintage Voyage",
    "image": "home-merch-supplier-vintage-voyage.webp",
    "score": 4.6,
    "detail": "PK · 795 Repeat Buyers"
  },
  {
    "id": "rvg-loop",
    "name": "RVG Loop",
    "image": "home-merch-supplier-rvg-loop.webp",
    "score": 4.8,
    "detail": "PK · 458 Repeat Buyers"
  },
  {
    "id": "diamond-y2k",
    "name": "Diamond Y2K",
    "image": "home-merch-supplier-diamond-y2k.webp",
    "score": 4.5,
    "detail": "PK · 356 Repeat Buyers"
  },
  {
    "id": "vintage-vault",
    "name": "Thrift Arena",
    "image": "home-merch-supplier-vintage-vault.webp",
    "score": 4.9,
    "detail": "PK · 337 Repeat Buyers"
  },
  {
    "id": "vibe-vintage",
    "name": "Vibe Vintage",
    "image": "home-merch-supplier-vibe-vintage.webp",
    "score": 4.7,
    "detail": "PK · 336 Repeat Buyers"
  }
];

const regionalSuppliers: Supplier[] = [
  {
    "id": "holland-wholesale",
    "name": "Vintagie",
    "image": "home-merch-supplier-holland-wholesale.webp",
    "score": 4.8,
    "detail": "EU · 0 Repeat Buyers"
  },
  {
    "id": "world-vintage-wholesale",
    "name": "World Vintage Wholesale",
    "image": "home-merch-supplier-world-vintage-wholesale.webp",
    "score": 4.7,
    "detail": "GB · 27 Repeat Buyers"
  },
  {
    "id": "vintage-wholesale-europe",
    "name": "Vintage Wholesale Europe",
    "image": "home-merch-supplier-vintage-wholesale-europe.webp",
    "score": 4.6,
    "detail": "EU · 8 Repeat Buyers"
  },
  {
    "id": "wxy-clothing",
    "name": "WxY Clothing",
    "image": "home-merch-supplier-wxy-clothing.webp",
    "score": 4.6,
    "detail": "GB · 17 Repeat Buyers"
  },
  {
    "id": "cottonopolis",
    "name": "Cottonopolis",
    "image": "home-merch-supplier-cottonopolis.webp",
    "score": 4.8,
    "detail": "GB · 66 Repeat Buyers"
  }
];

function SaleCard({ lot }: { lot: SaleLot }) {
  const productPath = `/products/${lot.id}`;
  const href = localListingIds.has(lot.id) ? productPath : `${fleek}${productPath}`;

  return (
    <Link className="home-merch-card home-sale-card" href={href}>
      <div className="home-merch-photo">
        <img src={`/fleek/${lot.image}`} alt="" loading="lazy" />
        <span className="home-sale-discount">{lot.promotion}</span>
      </div>
      <div className="home-merch-info">
        <p className="home-merch-name">{lot.name}</p>
        <div className="home-sale-price">
          <strong>{lot.price}</strong>
          <span>{lot.unitPrice}</span>
        </div>
        <p className="home-merch-meta">Shipping Inc.</p>
      </div>
    </Link>
  );
}

function SupplierCard({ supplier }: { supplier: Supplier }) {
  return (
    <a className="home-merch-card home-supplier-card" href={`${fleek}/vendor/${supplier.id}`}>
      <div className="home-merch-photo">
        <img src={`/fleek/${supplier.image}`} alt="" loading="lazy" />
      </div>
      <div className="home-merch-info">
        <p className="home-merch-name">{supplier.name}</p>
        <div className="home-supplier-rating" aria-label={`${supplier.score.toFixed(1)} out of 5 stars`}>
          <span className="home-supplier-stars" aria-hidden="true">
            ★★★★★
            <span style={{ width: `${supplier.score * 20}%` }}>★★★★★</span>
          </span>
          {supplier.score.toFixed(1)}
        </div>
        <p className="home-merch-meta">{supplier.detail}</p>
      </div>
    </a>
  );
}

export function FleekHomeMerchandising() {
  return (
    <>
      <section className="home-merch-section home-sale-section" aria-labelledby="home-cyber-week">
        <div className="home-merch-container">
          <header className="home-merch-heading">
            <div>
              <h2 id="home-cyber-week">Cyber Week</h2>
              <p>Up to 80% off across hundreds of vendors</p>
            </div>
            <a href={saleCollection}>View all →</a>
          </header>
          <div className="home-merch-grid">
            {saleLots.map((lot) => <SaleCard key={lot.id} lot={lot} />)}
          </div>
        </div>
      </section>
      <section className="home-merch-section" aria-labelledby="home-top-suppliers">
        <div className="home-merch-container">
          <header className="home-merch-heading">
            <div>
              <p className="home-merch-label">Verified suppliers</p>
              <h2 id="home-top-suppliers">Top rated suppliers</h2>
            </div>
            <a href={`${fleek}/vendors`}>View all suppliers →</a>
          </header>
          <div className="home-merch-grid">
            {topSuppliers.map((supplier) => <SupplierCard key={supplier.id} supplier={supplier} />)}
          </div>
        </div>
      </section>
      <section className="home-merch-section home-regional-suppliers" aria-labelledby="home-regional-suppliers">
        <div className="home-merch-container">
          <header className="home-merch-heading">
            <h2 id="home-regional-suppliers">UK &amp; EU Suppliers</h2>
          </header>
          <div className="home-merch-grid">
            {regionalSuppliers.map((supplier) => <SupplierCard key={supplier.id} supplier={supplier} />)}
          </div>
        </div>
      </section>
    </>
  );
}
