import Nav from "../components/ui/Nav";
import SwarmHero from "../components/lab/SwarmHero";
import Marquee from "../components/lab/Marquee";
import Chamber from "../components/lab/Chamber";
import ColonyDemo from "../components/colony/ColonyDemo";
import VerifyDemo from "../components/lab/VerifyDemo";
import ProveDemo from "../components/lab/ProveDemo";
import NftCarousel from "../components/showcase/NftCarousel";
import WorkIndex from "../components/lab/WorkIndex";
import About from "../components/lab/About";
import Contact from "../components/lab/Contact";

export default function Home() {
  return (
    <>
      <Nav />
      <main id="main">
        <SwarmHero />
        <Marquee />

        <section className="intro" id="lab" aria-labelledby="lab-title">
          <div className="wrap introGrid">
            <p className="label"><b>●</b> The Lab · 04 chambers</p>
            <h2 className="h2" id="lab-title" data-split>Don&rsquo;t read about the work. Use it.</h2>
          </div>
        </section>

        <Chamber num="01" label="Inventory" title="ColonyOS keeps one live count of the whole store."
          lede="Built for Fyre Ants Dispensary, the store I manage. Ring up a sale and watch stock leave the floor; restock from backstock and watch it climb."
          href="/work/colony" status="Now shipping" live>
          <ColonyDemo />
        </Chamber>

        <Chamber num="02" label="Verification" title="Proof of Product puts the package on-chain." flip
          lede="Spin the package, then press verify. Validators send proofs across the network until the block is sealed."
          href="/work/marketplace" status="In development">
          <VerifyDemo />
        </Chamber>

        <Chamber num="03" label="Privacy" title="zk-ID proves you're 21+. Nothing else."
          lede="Hold the button. Your name, birthday, address and license number dissolve; the counter only learns one fact."
          href="/work/zk-id" status="Concept">
          <ProveDemo />
        </Chamber>

        <Chamber num="04" label="Collection" title="Ganja Gang, made useful." flip
          lede="Each piece can carry product-linked perks: verified items, wallet check-ins, age-gated access. Grab the ring and spin it."
          href="/work/dazed-wallet" status="Launched">
          <NftCarousel />
        </Chamber>

        <WorkIndex />
        <About />
      </main>
      <Contact />
    </>
  );
}
