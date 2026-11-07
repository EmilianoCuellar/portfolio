import Nav from "../components/Nav";
import Footer from "../components/Footer";
import Hero from "../components/Hero";
import WorkShowcase from "../components/showcase/WorkShowcase";
import ColonySection from "../components/ColonySection";
import PopSection from "../components/PopSection";
import CollectionSection from "../components/CollectionSection";
import ZkHome from "../components/ZkHome";
import Contact from "../components/Contact";

export default function HomePage() {
  return (
    <>
      <Nav />
      <Hero />
      <div id="work"><WorkShowcase /></div>
      <ColonySection />
      <PopSection compact />
      <CollectionSection />
      <ZkHome />
      <Contact />
      <Footer />
    </>
  );
}
