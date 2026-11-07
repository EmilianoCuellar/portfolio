import Link from "next/link";
import ColonyDemo from "./colony/ColonyDemo";

export default function ColonySection({ showCta = true }: { showCta?: boolean }) {
  return (
    <section className="section" id="colony">
      <div className="container colSplit">
        <div className="panel panelPad colIntro" data-reveal>
          <div className="eyebrow">ColonyOS · Now shipping</div>
          <h2 className="heading-lg" data-split>The inventory platform my store runs on.</h2>
          <p className="copy">
            I built ColonyOS for Fyre Ants Dispensary, the store I manage in Easthampton, MA.
            A dispensary&rsquo;s product lives in three places at once (sales floor, backstock and
            vault) and moves all day. ColonyOS keeps one live count of all of it.
          </p>
          <ul className="colPoints" data-reveal-stagger>
            <li><strong>Real-time on every device.</strong> The whole team works in it at once.</li>
            <li><strong>Colony POS.</strong> A companion point of sale that rings sales straight into stock.</li>
            <li><strong>Monthly audits.</strong> Counts end in a report you can download, print or email.</li>
            <li><strong>Compliance built in.</strong> Purchase limits enforced at the register.</li>
          </ul>
          {showCta && (
            <div className="heroActions">
              <Link href="/work/colony" className="btnPrimary">Read the case study</Link>
            </div>
          )}
        </div>
        <div className="panel panelPad colDemoPanel" data-reveal>
          <ColonyDemo />
          <p className="colCaption muted">
            Try it: ring up a sale and watch stock leave the floor, or restock from backstock. Illustrative data.
          </p>
        </div>
      </div>
    </section>
  );
}
