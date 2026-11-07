"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { gsap, useGSAP } from "../../lib/gsap";
import WalletVisual from "../WalletVisual";
import { IsoMini, CubeMini, ZkPhoneMini } from "./Visuals";

const slides = [
  { title: "ColonyOS", kind: "Inventory platform · now shipping", line: "One live count of a dispensary's floor, backstock and vault, with its own POS.", href: "/work/colony", visual: <IsoMini />, accent: "green" },
  { title: "Proof of Product", kind: "On-chain verification", line: "Real cannabis products verified and tracked on the Dazed Blockchain.", href: "/work/marketplace", visual: <CubeMini />, accent: "cyan" },
  { title: "Dazed Wallet", kind: "Wallet product design", line: "Balances, NFTs and check-ins in one place. Hover it.", href: "/work/dazed-wallet", visual: <div className="vizWallet"><WalletVisual compact /></div>, accent: "pink" },
  { title: "zk-ID", kind: "Private age verification", line: "Prove you're 21+ at the counter without handing over your ID.", href: "/work/zk-id", visual: <ZkPhoneMini />, accent: "cyan" }
];

/**
 * Pinned horizontal tour on desktop (scroll moves the track sideways);
 * native swipe with scroll-snap on touch / narrow screens / reduced motion.
 */
export default function WorkShowcase() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 1081px)", () => {
        const t = track.current!;
        const distance = () => t.scrollWidth - t.clientWidth;
        root.current!.classList.add("isPinned");
        const tween = gsap.to(t.querySelector(".showRail"), {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => "+=" + distance(),
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            snap: { snapTo: 1 / (slides.length - 1), duration: 0.5, ease: "power2.inOut" },
            onUpdate: (self) => {
              gsap.set(bar.current, { scaleX: self.progress });
              setActive(Math.round(self.progress * (slides.length - 1)));
            }
          }
        });
        // Each slide's visual drifts slightly against the scroll for depth
        gsap.utils.toArray<HTMLElement>(".showVisual", root.current).forEach((v) => {
          gsap.fromTo(v, { xPercent: 8 }, {
            xPercent: -8, ease: "none",
            scrollTrigger: { trigger: v.closest(".showSlide"), containerAnimation: tween, start: "left right", end: "right left", scrub: true }
          });
        });
        return () => root.current?.classList.remove("isPinned");
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  // Native-scroll fallback progress
  const onScroll = () => {
    const t = track.current;
    if (!t || root.current?.classList.contains("isPinned")) return;
    const p = t.scrollLeft / Math.max(1, t.scrollWidth - t.clientWidth);
    if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    setActive(Math.round(p * (slides.length - 1)));
  };

  return (
    <section className="showcase" ref={root} aria-labelledby="work-title">
      <div className="container showHead">
        <div>
          <div className="eyebrow">Selected work</div>
          <h2 className="heading-lg" id="work-title" data-split>Real products. Real systems.</h2>
        </div>
        <div className="showMeta" aria-hidden="true">
          <span className="showCount"><b>0{active + 1}</b> / 0{slides.length}</span>
          <span className="showBar"><span ref={bar} /></span>
        </div>
      </div>

      <div className="showTrack" ref={track} onScroll={onScroll} tabIndex={0} aria-label="Projects, scroll sideways">
        <div className="showRail">
          {slides.map((s, i) => (
            <article key={s.title} className={`showSlide accent-${s.accent} ${i === active ? "isActive" : ""}`}>
              <div className="showVisual">{s.visual}</div>
              <div className="showText">
                <span className="showIndex">0{i + 1}</span>
                <span className="showKind">{s.kind}</span>
                <h3>{s.title}</h3>
                <p>{s.line}</p>
                <Link href={s.href} className="showLink">View case study <span aria-hidden="true">→</span></Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
