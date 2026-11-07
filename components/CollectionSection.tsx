import NftCarousel from "./showcase/NftCarousel";

export default function CollectionSection() {
  return (
    <section className="section sectionAir collection">
      <div className="container">
        <div className="splitHead" data-reveal>
          <div>
            <div className="eyebrow">The collection</div>
            <h2 className="heading-lg" data-split>Ganja Gang, made useful.</h2>
          </div>
          <p className="copy">
            Each piece can carry product-linked perks: PoP-verified items, wallet check-ins and
            age-gated access. Spin the ring to inspect them.
          </p>
        </div>
        <div data-reveal><NftCarousel /></div>
      </div>
    </section>
  );
}
