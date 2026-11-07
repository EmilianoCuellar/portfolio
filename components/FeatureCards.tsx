import Link from "next/link";

const cards = [
  {
    title: "ColonyOS",
    href: "/work/colony",
    featured: true,
    body: "The inventory, menu and commerce platform I built for Fyre Ants Dispensary, now rolling out in the store. Sales floor, backstock and vault stay in one real-time count across every device, with a companion Colony POS and monthly audit reports.",
    tags: ["Built for a real store", "Real-time sync", "Inventory audits", "Colony POS"]
  },
  {
    title: "Dazed Wallet",
    href: "/work/dazed-wallet",
    body: "A custom wallet visual designed specifically for this portfolio to show token balances, NFT utility, and check-in flows without relying on a website screenshot.",
    tags: ["Wallet UX", "Token flows", "NFT ownership", "Mobile logic"]
  },
  {
    title: "Proof of Product (PoP)",
    href: "/work/marketplace",
    body: "A blockchain-backed inventory and verification system designed to track real-world cannabis products, reduce discrepancies, and bring operational transparency on-chain.",
    tags: ["Inventory tracking", "On-chain verification", "Supply chain logic", "Real-world utility"]
  },
  {
    title: "zk-ID Verification",
    href: "/work/zk-id",
    body: "A privacy-first verification concept that communicates trust and eligibility clearly while keeping the interface simple and productized.",
    tags: ["Privacy UX", "Verification", "Compliance", "Systems thinking"]
  }
];

export default function FeatureCards() {
  return (
    <section className="section">
      <div className="container">
        <div className="sectionHeader" data-reveal>
          <div className="eyebrow">Selected work</div>
          <h2 className="heading-lg" data-split>Real products. Real systems. Not just concepts.</h2>
          <p className="lead">
            This work reflects how I think as a builder—combining product design, blockchain infrastructure, and real-world utility.
Every project here is designed with actual users, flows, and outcomes in mind.
          </p>
        </div>

        <div className="featureGrid" data-reveal-stagger>
          {cards.map((card) => (
            <Link
              key={card.title}
              href={card.href}
              className={`panel panelPad featureCard ${card.featured ? "featureCard--featured" : ""}`}
              data-tilt={card.featured ? "3" : "5"}
            >
              <span className="tiltGlare" aria-hidden="true" />
              <div className="eyebrow">{card.featured ? "Now shipping · Case study" : "Case study"}</div>
              <h3>{card.title}</h3>
              <p>{card.body}</p>
              <div className="tags">
                {card.tags.map((tag) => (
                  <span className="pill" key={tag}>{tag}</span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
