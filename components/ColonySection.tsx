import Link from "next/link";
import ColonyDemo from "./colony/ColonyDemo";

export default function ColonySection({ showCta = true }: { showCta?: boolean }) {
  return (
    <section className="section sectionAir" id="colony">
      <div className="container">
        <div className="splitHead">
          <div data-reveal>
            <div className="eyebrow eyebrowGreen">ColonyOS · Now shipping</div>
            <h2 className="heading-lg" data-split>The inventory platform my store runs on.</h2>
          </div>
          <div data-reveal>
            <p className="copy">
              Built for Fyre Ants Dispensary, where product lives on the sales floor, in backstock and in
              the vault at once. Ring up a sale below and watch it leave the floor.
            </p>
            {showCta && <Link href="/work/colony" className="showLink">Read the case study <span aria-hidden="true">→</span></Link>}
          </div>
        </div>
        <div data-reveal>
          <ColonyDemo />
          <p className="colCaption muted">Illustrative products and counts, not real store data.</p>
        </div>
      </div>
    </section>
  );
}
