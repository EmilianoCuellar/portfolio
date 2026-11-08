"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "../../lib/gsap";

const TEXT = "I run a cannabis dispensary in Massachusetts and build the software it runs on. On the floor it's counts, compliance and a line at the register. At the keyboard it's wallets, smart contracts and on-chain verification. ColonyOS is where the two meet: systems that hold up when real product moves through them.";
const EMBER = new Set(["ColonyOS", "real"]);

/** Words light up as you scroll through, so the paragraph reads at your pace. */
export default function About() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const words = gsap.utils.toArray<HTMLElement>(".aboutText .w", root.current);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      ScrollTrigger.create({
        trigger: root.current!.querySelector(".aboutText"), start: "top 75%", end: "bottom 45%", scrub: true,
        onUpdate: (s) => {
          const n = Math.round(s.progress * words.length);
          words.forEach((w, i) => w.classList.toggle("isLit", i < n));
        }
      });
    });
    mm.add("(prefers-reduced-motion: reduce)", () => { words.forEach((w) => w.classList.add("isLit")); });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section className="about" id="about" ref={root} aria-labelledby="about-title">
      <div className="wrap aboutGrid">
        <div>
          <h2 className="label" id="about-title"><b>●</b> About</h2>
          <p className="label" style={{ marginTop: 18 }}>General Manager<br />Fyre Ants Dispensary<br />Easthampton, MA</p>
        </div>
        <div>
          <p className="aboutText">
            {TEXT.split(" ").map((w, i) => (
              <span key={i} className={`w ${EMBER.has(w.replace(/[.,:]/g, "")) ? "isEmber" : ""}`}>{w} </span>
            ))}
          </p>
          <div className="toolbox" aria-label="What I work on">
            {["Product design", "Smart contracts", "Full-stack web", "Real-time systems", "3D & motion", "Retail operations"].map((t) => <span key={t}>{t}</span>)}
          </div>
        </div>
      </div>
    </section>
  );
}
