import Link from "next/link";
import ZkAnimation from "./ZkAnimation";

export default function ZkHome() {
  return (
    <section className="section sectionAir">
      <div className="container zkHomeGrid">
        <div data-reveal>
          <div className="eyebrow">zk-ID</div>
          <h2 className="heading-lg" data-split>Prove you&rsquo;re 21+. Share nothing else.</h2>
          <p className="copy">
            A zero-knowledge age check built for the dispensary counter. Press verify and watch the
            proof happen; the counter only ever learns &ldquo;yes.&rdquo;
          </p>
          <Link href="/work/zk-id" className="showLink">How it works <span aria-hidden="true">→</span></Link>
        </div>
        <div data-reveal><ZkAnimation compact /></div>
      </div>
    </section>
  );
}
