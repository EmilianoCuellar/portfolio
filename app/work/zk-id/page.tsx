import CasePage from "../../../components/lab/CasePage";
import ProveDemo from "../../../components/lab/ProveDemo";

export const metadata = { title: "zk-ID", description: "Zero-knowledge age verification for the dispensary counter." };

export default function Page() {
  return (
    <CasePage
      num="03" kicker="Privacy" title="zk-ID"
      lede="Age and eligibility checks built on zero-knowledge proofs. Instead of handing over a license, the customer proves they meet the requirement, and nothing more."
      meta={[["Role", "Product design · ZK flow"], ["Status", "Concept"], ["Ecosystem", "Dazed"]]}
      demo={<ProveDemo />} demoLabel="Try it · press and hold"
      story={<>
        <p>Every ID check at a counter exposes far more than it needs to: a name, a birthday, a home address, a license number. The counter only needs <strong>one bit</strong>.</p>
        <p>zk-ID makes that bit the whole transaction, and makes the moment of trust feel calm and obvious: what was checked, what was shared, what happens next.</p>
      </>}
      points={[
        ["Minimal exposure.", "The counter learns “21+, yes.” Not a name, address or birthday."],
        ["Clear outcome.", "The customer immediately knows they're approved and for how long the proof stays valid."],
        ["Built for regulated retail.", "Designed around dispensary check-ins and age-gated purchases from the start."]
      ]}
      next={{ href: "/work/dazed-wallet", name: "Dazed Wallet" }}
    />
  );
}
