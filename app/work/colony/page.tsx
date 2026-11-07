import Nav from "../../../components/Nav";
import Footer from "../../../components/Footer";
import Contact from "../../../components/Contact";
import ColonySection from "../../../components/ColonySection";

export const metadata = {
  title: "ColonyOS | Emiliano Cuellar",
  description: "ColonyOS: the real-time inventory, menu and commerce platform built for Fyre Ants Dispensary, with a companion Colony POS."
};

const modules = [
  ["Live stock across every zone", "Sales floor, backstock and vault are tracked as separate locations of the same product, and counts update in real time on every device the team has open."],
  ["Planograms", "Shelf and display layouts live alongside stock, so the floor matches the plan and gaps are obvious."],
  ["Menu & commerce", "The customer-facing menu reads from the same live inventory, so what's listed is what's on hand."],
  ["Monthly audits", "Full counts of floor, backstock and vault, ending in a report you can download, print or email."],
  ["Colony POS", "A separate point-of-sale app that talks to ColonyOS directly. Every sale moves stock."],
  ["Compliance baseline", "Purchase limits are enforced at the register, using the 2 oz Massachusetts daily limit."]
];

const decisions = [
  ["Integrations are optional, not load-bearing.", "Fyre Ants runs on Dutchie today. In ColonyOS, Dutchie is an optional integration: the store's data lives in Colony, and the plan is to migrate inventory out of Dutchie entirely."],
  ["The store is an account; Colony is the product.", "Fyre Ants appears only as the store name inside ColonyOS. Everything else says Colony, so the platform can serve more than one dispensary."],
  ["Real-time by default.", "Built on Firebase so the whole team can work in it at once without anyone hitting refresh."],
  ["Audits produce something a manager can hand over.", "The output of a count isn't a screen. It's a report you can download, print or email."]
];

const roadmap = [
  ["Now", "Beta testing with real staff and rolling out at Fyre Ants."],
  ["Next", "Migrating the store's inventory from Dutchie into Colony."],
  ["Then", "A server-side Metrc connection so state reporting flows from the same source of truth."]
];

export default function ColonyPage() {
  return (
    <>
      <Nav />
      <section className="section pageHero">
        <div className="container">
          <div className="eyebrow">Case study</div>
          <h1 className="heading-xl" data-split>ColonyOS</h1>
          <p className="lead" data-reveal>
            The inventory, menu and commerce platform I built for Fyre Ants Dispensary, the store I manage,
            with a companion Colony POS that rings sales straight into stock.
          </p>
        </div>
      </section>

      <ColonySection showCta={false} />

      <section className="section">
        <div className="container">
          <div className="sectionHeader" data-reveal>
            <div className="eyebrow">What it does</div>
            <h2 className="heading-lg" data-split>Built around how a dispensary actually moves product.</h2>
          </div>
          <div className="colModules" data-reveal-stagger>
            {modules.map(([t, d], i) => (
              <div key={t} className={`panel casePanel ${i === 0 ? "colModuleLead" : ""}`} data-tilt="4">
                <span className="tiltGlare" aria-hidden="true" />
                <span className="popStepIndex colModuleNum">0{i + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container splitGrid">
          <div className="panel casePanel" data-reveal>
            <div className="eyebrow">Decisions</div>
            <h3 style={{ marginTop: 12 }}>The calls that shaped it</h3>
            <ol className="colDecisions">
              {decisions.map(([b, s]) => (
                <li key={b}><strong>{b}</strong><span>{s}</span></li>
              ))}
            </ol>
          </div>
          <div className="panel casePanel" data-reveal>
            <div className="eyebrow">Status</div>
            <h3 style={{ marginTop: 12 }}>Where it&rsquo;s headed</h3>
            <ol className="colRoadmap">
              {roadmap.map(([w, t]) => (
                <li key={w}><span className="pill">{w}</span><span>{t}</span></li>
              ))}
            </ol>
          </div>
        </div>
      </section>
      <Contact />
      <Footer />
    </>
  );
}
