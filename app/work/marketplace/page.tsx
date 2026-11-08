import CasePage from "../../../components/lab/CasePage";
import VerifyDemo from "../../../components/lab/VerifyDemo";

export const metadata = { title: "Proof of Product", description: "A consensus model that verifies real cannabis products on the Dazed Blockchain." };

export default function Page() {
  return (
    <CasePage
      num="02" kicker="Verification" title="Proof of Product"
      lede="A consensus model for the Dazed Blockchain that validates the existence, movement and status of real cannabis products, not just token transfers."
      meta={[["Role", "Protocol & product design"], ["Status", "In development"], ["Chain", "Dazed Blockchain"]]}
      demo={<VerifyDemo />} demoLabel="Try it · drag the package, then verify"
      story={<>
        <p>Every product gets a unique identifier tied to its <strong>state package tag</strong>. As it moves from intake to shelf to sale, each change is recorded and verified, so a dispensary can catch discrepancies as they happen instead of at the next audit.</p>
        <p>Each package can also link to a <strong>Product-Linked Asset (PAL)</strong>: product metadata in an NFT shape, carrying batch, verification, inventory state and eligibility.</p>
      </>}
      points={[
        ["Product created", "Inventory enters the system with product details and source data."],
        ["Package tag assigned", "Each item is tied to its state compliance identifier."],
        ["Verified on-chain", "The product record is validated and anchored to the Dazed Blockchain."],
        ["Inventory tracked", "Movement, location and status changes are recorded as they happen."],
        ["Sale or transfer logged", "The final transaction preserves traceability end to end."]
      ]}
      next={{ href: "/work/zk-id", name: "zk-ID" }}
    />
  );
}
