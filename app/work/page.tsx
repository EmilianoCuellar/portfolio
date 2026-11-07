import Nav from "../../components/Nav";
import Footer from "../../components/Footer";
import WorkShowcase from "../../components/showcase/WorkShowcase";
import CollectionSection from "../../components/CollectionSection";
import Contact from "../../components/Contact";

export const metadata = { title: "Work | Emiliano Cuellar" };

export default function WorkPage() {
  return (
    <>
      <Nav />
      <section className="section pageHero">
        <div className="container">
          <div className="eyebrow">Work</div>
          <h1 className="heading-lg" data-split>Four case studies in real-world Web3 product design.</h1>
          <p className="lead" data-reveal>
            Live inventory in a real store, verified products on-chain, a wallet built for using rather
            than holding, and private age checks at the counter.
          </p>
        </div>
      </section>
      <WorkShowcase />
      <CollectionSection />
      <Contact />
      <Footer />
    </>
  );
}
