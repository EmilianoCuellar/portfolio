import CasePage from "../../../components/lab/CasePage";
import ColonyDemo from "../../../components/colony/ColonyDemo";

export const metadata = { title: "ColonyOS", description: "ColonyOS: the real-time inventory, menu and commerce platform built for Fyre Ants Dispensary." };

export default function Page() {
  return (
    <CasePage
      num="01" kicker="Inventory" title="ColonyOS"
      lede="The inventory, menu and commerce platform I built for Fyre Ants Dispensary, the store I manage in Easthampton, MA, with a companion Colony POS that rings sales straight into stock."
      meta={[["Role", "Founder · product · full-stack"], ["Status", "Now shipping"], ["Built on", "Firebase, real-time"]]}
      demo={<ColonyDemo />} demoLabel="Try it · illustrative data"
      story={<>
        <p>A dispensary&rsquo;s product lives in three places at once, <strong>the sales floor, backstock and the vault</strong>, and it moves all day. ColonyOS keeps one live count of all of it, on every device the team has open.</p>
        <p>It handles planograms, the customer menu, monthly audits that end in a report you can download, print or email, and a separate <strong>Colony POS</strong> that talks to it directly.</p>
      </>}
      points={[
        ["Integrations are optional, not load-bearing.", "Fyre Ants runs on Dutchie today; in ColonyOS it's an optional integration, and the plan is to migrate the store's inventory into Colony."],
        ["The store is an account. Colony is the product.", "Fyre Ants appears only as the store name inside ColonyOS, so the platform can serve more than one dispensary."],
        ["Real-time by default.", "The whole team works in it at once without anyone hitting refresh."],
        ["Compliance at the register.", "Purchase limits are enforced in the sale itself, using the 2 oz Massachusetts daily limit."],
        ["What's next.", "Beta with real staff, the Dutchie migration, then a server-side Metrc connection."]
      ]}
      next={{ href: "/work/marketplace", name: "Proof of Product" }}
    />
  );
}
