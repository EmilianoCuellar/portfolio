"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "../../lib/gsap";

// Traits describe what's visible in each piece of art.
const nfts = [
  { n: 1, bg: "#d9622b", traits: [["Background", "Ember"], ["Headwear", "Pink headphones"], ["Eyes", "Hypno swirl"], ["Outfit", "Forest hoodie"]] },
  { n: 2, bg: "#6d3fd1", traits: [["Background", "Violet"], ["Headwear", "Spectrum halo"], ["Eyes", "Red-eye"], ["Outfit", "Black D hoodie"]] },
  { n: 3, bg: "#c13fa5", traits: [["Background", "Magenta"], ["Headwear", "Pink crown"], ["Hair", "Braids"], ["Outfit", "White D crop"]] },
  { n: 4, bg: "#2a2a30", traits: [["Background", "Midnight"], ["Headwear", "Pink headphones"], ["Eyes", "Dazed"], ["Outfit", "Black D hoodie"]] },
  { n: 5, bg: "#c9a63c", traits: [["Background", "Gold"], ["Headwear", "Spectrum halo"], ["Face", "Knit ski mask"], ["Outfit", "Dazed jacket"]] }
] as const;

const STEP = 360 / nfts.length;

export default function NftCarousel() {
  const root = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const angle = useRef({ v: 0 });
  const drag = useRef<{ x: number; start: number; moved: boolean } | null>(null);
  const [index, setIndex] = useState(0);

  const norm = (i: number) => ((i % nfts.length) + nfts.length) % nfts.length;

  /** Push the current ring angle to the DOM: rotate the ring, dim cards facing away. */
  const paint = useCallback(() => {
    const a = angle.current.v;
    if (ring.current) ring.current.style.transform = `translateZ(calc(var(--r) * -1)) rotateY(${a}deg)`;
    ring.current?.querySelectorAll<HTMLElement>(".nftCard").forEach((card, i) => {
      const rel = (((i * STEP + a) % 360) + 540) % 360 - 180; // -180..180, 0 = facing viewer
      const f = Math.cos((rel * Math.PI) / 180); // 1 front, -1 back
      card.style.setProperty("--face", String(Math.max(0, f)));
      card.style.zIndex = String(Math.round((f + 1) * 10));
    });
  }, []);

  const { contextSafe } = useGSAP({ scope: root });

  const goTo = contextSafe((i: number) => {
    // Shortest path to card i
    const target = -i * STEP;
    let delta = ((target - angle.current.v) % 360 + 540) % 360 - 180;
    if (Math.abs(delta) < 0.01) delta = 0;
    setIndex(norm(i));
    gsap.to(angle.current, {
      v: angle.current.v + delta,
      duration: prefersReducedMotion() ? 0 : 0.9,
      ease: "expo.out",
      onUpdate: paint
    });
  });

  useEffect(() => { paint(); }, [paint]);

  // Pointer drag (mouse + touch); a tap without movement selects the tapped card
  const onDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, start: angle.current.v, moved: false };
    gsap.killTweensOf(angle.current);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > 4) drag.current.moved = true;
    angle.current.v = drag.current.start + dx * 0.35;
    paint();
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (!d.moved) {
      const hit = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>("[data-i]");
      if (hit) return goTo(Number(hit.dataset.i));
    }
    goTo(Math.round(-angle.current.v / STEP));
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); goTo(index + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); goTo(index - 1); }
  };

  const cur = nfts[index];

  return (
    <div className="nftWrap" ref={root}>
      <div
        className="nftStage"
        role="group"
        aria-roledescription="carousel"
        aria-label="Ganja Gang collection. Drag or use arrow keys to rotate."
        data-cursor="Drag"
        tabIndex={0}
        onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        style={{ "--glow": cur.bg } as React.CSSProperties}
      >
        <div className="nftRing" ref={ring}>
          {nfts.map((nft, i) => (
            <div
              key={nft.n}
              data-i={i}
              className={`nftCard ${i === index ? "isCurrent" : ""}`}
              style={{ transform: `rotateY(${i * STEP}deg) translateZ(var(--r))` }}
              aria-hidden={i !== index}
            >
              <Image src={`/images/ganja-gang/${nft.n}.webp`} alt={`Ganja Gang #${1000 + nft.n}`} width={520} height={520} draggable={false} />
              <span className="nftCardTag">#{1000 + nft.n}</span>
            </div>
          ))}
        </div>
        <div className="nftFloor" aria-hidden="true" />
      </div>

      <div className="nftInfo" aria-live="polite">
        <div className="eyebrow">Ganja Gang · Product-linked assets</div>
        <h3 className="nftTitle">Ganja Gang #{1000 + cur.n}</h3>
        <div className="nftTraits">
          {cur.traits.map(([k, v]) => (
            <span key={k}><small>{k}</small><b>{v}</b></span>
          ))}
        </div>
        <div className="nftBadges">
          <span className="marketBadge verified">PoP linked</span>
          <span className="marketBadge">21+ via zk-ID</span>
          <span className="marketBadge">Wallet ready</span>
        </div>
        <div className="nftControls">
          <button type="button" className="nftArrow" onClick={() => goTo(index - 1)} aria-label="Previous NFT">←</button>
          <div className="nftDots">
            {nfts.map((nft, i) => (
              <button key={nft.n} type="button" className={i === index ? "isOn" : ""} onClick={() => goTo(i)} aria-label={`Show #${1000 + nft.n}`} />
            ))}
          </div>
          <button type="button" className="nftArrow" onClick={() => goTo(index + 1)} aria-label="Next NFT">→</button>
        </div>
        <p className="nftHint muted">Drag the ring, swipe, or use ← → keys.</p>
      </div>
    </div>
  );
}
