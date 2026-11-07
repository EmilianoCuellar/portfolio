import Link from "next/link";
import WalletVisual from "./WalletVisual";
import HeroScene from "./motion/HeroScene";

export default function Hero() {
  return (
    <section className="heroSection">
      <HeroScene />
      <div className="container heroGrid">
        <div className="heroCopy">
          <div className="eyebrow" data-reveal>Product Designer × Blockchain Engineer × Web3 Builder</div>
          <h1 className="heading-xl" data-split>Building Web3 products that actually work in the real world.</h1>
          <p className="lead" data-reveal>
            Wallets, NFT ecosystems and on-chain systems built for real usage, plus ColonyOS,
            the inventory platform my dispensary runs on.
          </p>
          <div className="heroActions" data-reveal>
            <Link href="/#work" className="btnPrimary" data-magnetic>Explore the work</Link>
            <Link href="/work/colony" className="btnSecondary">See ColonyOS</Link>
          </div>
        </div>
        <div className="heroWallet" data-reveal>
          <WalletVisual />
        </div>
      </div>
      <a href="#work" className="scrollCue" aria-label="Scroll to work"><span /></a>
    </section>
  );
}
