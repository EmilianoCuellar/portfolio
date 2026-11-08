import CasePage from "../../../components/lab/CasePage";
import WalletDemo from "../../../components/lab/WalletDemo";

export const metadata = { title: "Dazed Wallet", description: "One wallet for $DZD, Ganja Gang NFTs, PoP-verified purchases and zk-ID check-ins." };

export default function Page() {
  return (
    <CasePage
      num="04" kicker="Wallet" title="Dazed Wallet"
      lede="A wallet that brings the whole Dazed ecosystem into one surface: $DZD balances, Ganja Gang NFTs, PoP-verified purchases and zk-ID check-ins."
      meta={[["Role", "Product design · UX"], ["Status", "Concept"], ["Ecosystem", "Dazed"]]}
      demo={<WalletDemo />} demoLabel="Move your cursor over it"
      story={<>
        <p>After launching <strong>Ganja Gang</strong>, the lesson was clear: working technology isn&rsquo;t a working product. Nobody had a reason to come back after minting.</p>
        <p>The wallet is built for <strong>using</strong>, not holding: balance first, actions second, and NFTs that carry real perks instead of sitting in a collectibles tab.</p>
      </>}
      points={[
        ["Balance is the anchor.", "Value and recent activity come first, so every other action has context."],
        ["Actions over holdings.", "Send, receive and check in sit at the top."],
        ["NFTs carry utility.", "Ganja Gang pieces sit in the main flow as assets with perks."],
        ["Calm, not crypto-loud.", "Premium, but readable by someone who has never used a wallet."]
      ]}
      next={{ href: "/work/colony", name: "ColonyOS" }}
    />
  );
}
