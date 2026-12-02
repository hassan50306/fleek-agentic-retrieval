import { Check, X } from "lucide-react";
import "./home-closing.css";

const comparison = [
  ["Range", "2k+ suppliers. 1m+ bundles, updated daily.", "One supplier's stock", "Whatever turns up that day"],
  ["Supplier vetting", "Vetted, review-backed suppliers", "Down to trust", "None"],
  ["Buyer protection", "On every order", "Rarely offered", "No returns"],
  ["Time spent", "Source from your phone", "Warehouse trips", "Early starts, hours digging"],
] as const;

const steps = [
  ["Download our app", "Get the app from the Apple App Store or Google Play Store."],
  ["Choose a bundle", "Explore bundles by category (denim, tees, Y2K) and place your order."],
  ["List for resale", "Share your picks in your shop and start making sales."],
] as const;

const testimonials = [
  {
    name: "Rachel D.",
    context: "Full-time reseller · eBay & Vinted",
    color: "blue",
    text: "Reselling hasn’t just paid bills, it’s given me back my self-worth and hope. I’ve gone from surviving day-to-day to finally being financially free, confident, and excited for my future after the military.",
  },
  {
    name: "Hannah P.",
    context: "Vintage reseller · Vinted",
    color: "gray",
    text: "No one has bundles like Fleek does, it’s legit the best. I wouldn’t choose any other platform. I feel really comfortable with the Fleek website and it’s simple to use and figure out with my autism, so grateful!",
  },
  {
    name: "Meg P.",
    context: "Full-time reseller · Depop",
    color: "black",
    text: "Reselling has given me the confidence to trust my eye, run my own business, and turn something I genuinely love doing into an opportunity. Trust your taste, and remember that consistency and patience matter far more than finding one perfect item.",
  },
] as const;

const downloads = [
  ["App Store", "Download on the", "apple.svg", "https://apps.apple.com/gb/app/fleek-wholesale/id1631016145"],
  ["Google Play", "Download on", "android.svg", "https://play.google.com/store/apps/details?id=com.fleekcustomer"],
] as const;

function CompareSourcing() {
  return (
    <section className="fleek-closing-section fleek-closing-compare" aria-labelledby="fleek-sourcing-title">
      <div className="fleek-closing-frame">
        <header className="fleek-closing-compare-header">
          <p className="fleek-closing-eyebrow">Compare your options</p>
          <h2 id="fleek-sourcing-title">Fleek vs. the way you source now</h2>
          <p>Wholesaler or car boots &amp; markets. Here&apos;s what changes when you source on Fleek.</p>
        </header>
        <table className="fleek-closing-table">
          <caption>Fleek compared with a local wholesaler and car boots &amp; markets</caption>
          <thead>
            <tr>
              <th scope="col" className="fleek-closing-criteria">What you get</th>
              <th scope="col" className="fleek-closing-highlight">Fleek</th>
              <th scope="col">Local wholesaler</th>
              <th scope="col">Car boots &amp; markets</th>
            </tr>
          </thead>
          <tbody>
            {comparison.map(([label, fleek, wholesale, markets]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td className="fleek-closing-highlight">
                  <div className="fleek-closing-result">
                    <Check className="fleek-closing-yes" size={18} strokeWidth={2.5} aria-hidden="true" />
                    <span>{fleek}</span>
                  </div>
                </td>
                <td data-label="Local wholesaler">
                  <div className="fleek-closing-result">
                    <X className="fleek-closing-no" size={18} aria-hidden="true" />
                    <span>{wholesale}</span>
                  </div>
                </td>
                <td data-label="Car boots & markets">
                  <div className="fleek-closing-result">
                    <X className="fleek-closing-no" size={18} aria-hidden="true" />
                    <span>{markets}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="fleek-closing-compare-action">
          <a className="fleek-closing-download" href="https://qr.io/r/QkerCz">Download the app</a>
        </div>
      </div>
    </section>
  );
}

export function FleekHomeClosing() {
  return (
    <div className="fleek-closing">
      <CompareSourcing />
      <section className="fleek-closing-section fleek-closing-steps" aria-labelledby="fleek-reselling-title">
        <div className="fleek-closing-frame">
          <p className="fleek-closing-eyebrow">Join Fleek today</p>
          <h2 id="fleek-reselling-title">Start reselling in 3 steps</h2>
          <ol className="fleek-closing-step-grid">
            {steps.map(([title, description], index) => (
              <li key={title}>
                <div className="fleek-closing-step-number" aria-hidden="true">{index + 1}.</div>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="fleek-closing-section fleek-closing-community" aria-labelledby="fleek-community-title">
        <div className="fleek-closing-frame">
          <p className="fleek-closing-eyebrow">Real resellers. Real results.</p>
          <h2 id="fleek-community-title">What our community says</h2>
          <div className="fleek-closing-review-grid">
            {testimonials.map(({ name, context, color, text }) => (
              <figure key={name}>
                <div className="fleek-closing-stars" aria-hidden="true">★★★★★</div>
                <blockquote>{text}</blockquote>
                <figcaption>
                  <span className={`fleek-closing-avatar fleek-closing-avatar-${color}`} aria-hidden="true">{name[0]}</span>
                  <div>
                    <strong>{name}</strong>
                    <p>{context}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
      <section className="fleek-closing-section fleek-closing-app" aria-labelledby="fleek-app-title">
        <div className="fleek-closing-frame">
          <h2 id="fleek-app-title">Your next bundle is <span>one order away</span></h2>
          <div className="fleek-closing-stores">
            {downloads.map(([store, label, icon, href]) => (
              <a className="fleek-closing-download" href={href} key={store}>
                <img src={`/fleek/${icon}`} alt="" width={28} height={28} />
                <span><small>{label}</small><strong>{store}</strong></span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
