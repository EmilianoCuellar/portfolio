export type Project = { slug: string; href: string; num: string; name: string; kind: string; status: string; pv: string; glyph: string; external?: boolean };

export const projects: Project[] = [
  { slug: "colony", href: "/work/colony", num: "01", name: "ColonyOS", kind: "Inventory, menu & commerce platform", status: "Now shipping", pv: "colony", glyph: "◎" },
  { slug: "pop", href: "/work/marketplace", num: "02", name: "Proof of Product", kind: "On-chain product verification", status: "In development", pv: "pop", glyph: "✓" },
  { slug: "zk", href: "/work/zk-id", num: "03", name: "zk-ID", kind: "Zero-knowledge age checks", status: "Concept", pv: "zk", glyph: "21+" },
  { slug: "wallet", href: "/work/dazed-wallet", num: "04", name: "Dazed Wallet", kind: "Wallet product design", status: "Concept", pv: "wallet", glyph: "D" },
  { slug: "gang", href: "https://www.ganjagang.xyz/", num: "05", name: "Ganja Gang", kind: "NFT collection", status: "Launched", pv: "img", glyph: "", external: true }
];
