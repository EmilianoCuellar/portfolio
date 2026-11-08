"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "../../lib/gsap";

const WORDS = ["ColonyOS", "Proof of Product", "zk-ID", "Dazed Wallet", "Ganja Gang"];

/** Endless ribbon whose speed and direction follow your scroll velocity. */
export default function Marquee() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const track = root.current!.querySelector(".marqueeTrack")!;
      const loop = gsap.to(track, { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
      let dir = 1;
      ScrollTrigger.create({
        trigger: root.current, start: "top bottom", end: "bottom top",
        onUpdate: (self) => {
          const v = self.getVelocity();
          dir = v < 0 ? -1 : 1;
          gsap.to(loop, { timeScale: dir * (1 + Math.min(Math.abs(v) / 400, 5)), duration: 0.2, overwrite: true });
          gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.25, overwrite: false });
        }
      });
    });
    return () => mm.revert();
  }, { scope: root });

  const row = WORDS.map((w, i) => (
    <span className="marqueeItem" key={w + i}>
      <span className={i % 2 ? "outline" : ""}>{w}</span><i>✺</i>
    </span>
  ));
  return (
    <div className="marquee" ref={root} aria-hidden="true">
      <div className="marqueeTrack">{row}{row}</div>
    </div>
  );
}
