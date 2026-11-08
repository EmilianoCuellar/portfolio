"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "../../lib/gsap";

/** First visit per session: a ~1.3s count to 100, then the panel lifts. Content is in the DOM underneath. */
const markReady = () => {
  (window as unknown as { __colonyReady?: boolean }).__colonyReady = true;
  window.dispatchEvent(new Event("colony:ready"));
};

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const [show, setShow] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try { seen = sessionStorage.getItem("colony-loaded") === "1"; sessionStorage.setItem("colony-loaded", "1"); } catch {}
    if (reduce || seen) { setShow(false); markReady(); return; }
    const state = { n: 0 };
    const tl = gsap.timeline({
      onComplete: () => { setShow(false); }
    });
    tl.to(state, { n: 100, duration: 1.3, ease: "power2.inOut", onUpdate: () => {
        if (num.current) num.current.textContent = String(Math.round(state.n)).padStart(3, "0");
      } })
      .to(".preloaderBar", { scaleX: 1, duration: 1.3, ease: "power2.inOut" }, 0)
      .add(markReady)
      .to(root.current, { yPercent: -100, duration: 0.9, ease: "expo.inOut" }, "+=0.1");
    return () => { tl.kill(); };
  }, []);

  if (!show) return null;
  return (
    <div className="preloader" ref={root} aria-hidden="true">
      <div className="preloaderBar" />
      <div className="preloaderCount"><span ref={num}>000</span></div>
      <p className="preloaderNote label">The colony is waking</p>
    </div>
  );
}
