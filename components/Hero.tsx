import Link from "next/link";
import WalletVisual from "./WalletVisual";
import HeroScene from "./motion/HeroScene";
import FlipTile from "./motion/FlipTile";

export default function Hero() {
  return (
    <section className="section heroSection">
      <HeroScene />
      <div className="container grid-hero">
        <div className="panel heroLeft" data-reveal>
          <div className="heroTop">
            <div className="eyebrow">Product Designer × Blockchain Engineer × Web3 Builder</div>
            <h1 className="heading-xl" data-split>Building Web3 products that actually work in the real world.</h1>
            <p className="lead">
              I design and build wallet systems, NFT ecosystems, and on-chain product experiences focused on real usage—not speculation.
              From smart contracts to UI, I focus on making Web3 feel usable, valuable, and scalable.
            </p>

            <div className="heroActions">
              <Link href="/work" className="btnPrimary" data-magnetic>View Case Studies</Link>
              <Link href="/work/colony" className="btnSecondary">See ColonyOS</Link>
            </div>
          </div>

          <div className="heroStats" data-reveal-stagger>
            <div className="statCard">
              <strong data-count>4</strong>
              <span>Core product surfaces: inventory operations, wallet, tokenized assets, and privacy-first verification.</span>
            </div>
            <div className="statCard">
              <strong data-count>5</strong>
              <span>Original Ganja Gang NFTs used as real visual proof throughout the product concepts.</span>
            </div>
            <div className="statCard">
              <strong data-count>1</strong>
              <span>Real store rolling out ColonyOS, the inventory platform I built for Fyre Ants Dispensary.</span>
            </div>
          </div>
        </div>

        <div className="heroRight">
          <div className="panel walletPreview" data-reveal>
            <div className="previewHead">
              <span className="previewLabel">Dazed Wallet visual</span>
              <div className="windowDots"><span/><span/><span/></div>
            </div>
            <WalletVisual />
          </div>

          <div className="heroMiniGrid" data-reveal-stagger>
            <FlipTile n={3} traits={[["Crown", "Pink"], ["Eyes", "Dazed"], ["Utility", "PAL perks"], ["PoP", "Linked"]]} />
            <FlipTile n={5} traits={[["Halo", "Spectrum"], ["Mask", "Knit"], ["Utility", "Check-in"], ["zk-ID", "21+ ready"]]} />
          </div>
        </div>
      </div>
    </section>
  );
}
