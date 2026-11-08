"use client";

import { useEffect, useRef } from "react";
import { gsap } from "../../lib/gsap";

/** Dazed Wallet as a physical object: tilts toward the pointer, layers lift in depth, glare follows. */
export default function WalletDemo() {
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = card.current!;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stage = el.parentElement!;
    gsap.set(el, { transformPerspective: 1000 });
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.6, ease: "power3.out" });
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.6, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      ry(gsap.utils.clamp(-14, 14, px * 22)); rx(gsap.utils.clamp(-14, 14, -py * 22));
      el.style.setProperty("--gx", `${(px + 0.5) * 100}%`); el.style.setProperty("--gy", `${(py + 0.5) * 100}%`);
      el.classList.add("isTilting");
    };
    const leave = () => { rx(0); ry(0); el.classList.remove("isTilting"); };
    stage.addEventListener("pointermove", move); stage.addEventListener("pointerleave", leave);
    return () => { stage.removeEventListener("pointermove", move); stage.removeEventListener("pointerleave", leave); };
  }, []);
  return (
    <div className="stage walletStage">
      <div className="wallet" ref={card} role="img" aria-label="Dazed Wallet mockup: 4,206.90 DZD balance, Ganja Gang NFTs, cached zk-ID proof">
        <span className="walletGlare" aria-hidden="true" />
        <div className="walletTop" style={{ "--z": "20px" } as React.CSSProperties}>
          <span style={{ display: "flex", gap: 10, alignItems: "center", fontWeight: 700 }}><span className="walletLogo">D</span>Dazed Wallet</span>
          <span className="statusPill isOk">Connected</span>
        </div>
        <div className="walletBal" style={{ "--z": "56px" } as React.CSSProperties}>
          <span className="label">Total balance</span>
          <strong>4,206.90 DZD</strong>
          <span style={{ color: "var(--ok)", fontSize: 14 }}>+12.4% · rewards from PoP-verified purchases</span>
        </div>
        <div className="walletActs" style={{ "--z": "38px" } as React.CSSProperties}><span>Send</span><span>Receive</span><span>Check in</span></div>
        <div style={{ "--z": "18px" } as React.CSSProperties}>
          <div className="walletRow"><div><b>$DZD</b><small>Gas + rewards</small></div><div style={{ textAlign: "right" }}><b>3,800</b><small>Staked</small></div></div>
          <div className="walletRow"><div><b>Ganja Gang</b><small>Product-linked perks</small></div><div style={{ textAlign: "right" }}><b>× 4</b><small>PALs</small></div></div>
          <div className="walletRow"><div><b>zk-ID</b><small>Age proof</small></div><div style={{ textAlign: "right" }}><b>Cached · 24h</b><small>No PII on-chain</small></div></div>
        </div>
      </div>
    </div>
  );
}
