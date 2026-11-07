"use client";

import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "../../lib/gsap";

export const popSteps = [
  { title: "Product Created", desc: "Inventory enters the system with product details and source data.", glyph: "＋" },
  { title: "Metrc ID Assigned", desc: "Each item is tied to a unique package identifier for compliance.", glyph: "#" },
  { title: "PoP Verified On-Chain", desc: "The product record is validated and anchored to the blockchain.", glyph: "✓" },
  { title: "Inventory Updated", desc: "Stock movement, location, and status changes are tracked in real time.", glyph: "⇅" },
  { title: "Sale or Transfer Logged", desc: "Final transactions are recorded to preserve traceability and reduce discrepancies.", glyph: "→" }
];

// Which way the box turns to face the viewer for each step (front, right, back, left, top)
const POSES = [
  { rotateY: 0, rotateX: 0 },
  { rotateY: -90, rotateX: 0 },
  { rotateY: -180, rotateX: 0 },
  { rotateY: -270, rotateX: 0 },
  { rotateY: -360, rotateX: -68 }
];
const FACES = ["front", "right", "back", "left", "top"];

/**
 * Pinned, scroll-scrubbed 3D product box: each face is one PoP step.
 * Pins only on wide screens with motion allowed; otherwise steps are tappable.
 */
export default function PopCube() {
  const root = useRef<HTMLDivElement>(null);
  const cube = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const scrubbing = useRef(false);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 1081px)", () => {
        scrubbing.current = true;
        const section = root.current!.closest(".splitGrid") as HTMLElement;
        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut", duration: 1 },
          scrollTrigger: {
            id: "popCube",
            trigger: section,
            start: "center center",
            end: "+=260%",
            pin: true,
            scrub: 0.8,
            snap: { snapTo: 1 / (POSES.length - 1), duration: 0.4, ease: "power1.inOut" },
            onUpdate: (self) => setActive(Math.round(self.progress * (POSES.length - 1)))
          }
        });
        POSES.slice(1).forEach((pose) => tl.to(cube.current, pose));
        return () => { scrubbing.current = false; };
      });
      // Idle float when not pinned
      mm.add("(prefers-reduced-motion: no-preference) and (max-width: 1080px)", () => {
        gsap.to(root.current!.querySelector(".popStage"), { y: -8, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  const goTo = contextSafe((i: number) => {
    setActive(i);
    if (scrubbing.current) {
      // Scroll to the matching point of the pinned section
      const st = ScrollTrigger.getById("popCube");
      if (st) {
        const top = st.start + (st.end - st.start) * (i / (POSES.length - 1));
        const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
        if (lenis) lenis.scrollTo(top, { duration: 1 });
        else window.scrollTo({ top, behavior: "smooth" });
      }
      return;
    }
    gsap.to(cube.current, { ...POSES[i], duration: 0.8, ease: "expo.out" });
  });

  return (
    <div className="popCubeWrap" ref={root}>
      <div className="popStage" aria-hidden="true">
        <div className="popCubeCam">
        <div className="popCube" ref={cube}>
          {popSteps.map((s, i) => (
            <div key={s.title} className={`popFace popFace-${FACES[i]}`}>
              <span className="popFaceNum">0{i + 1}</span>
              <span className="popFaceGlyph">{s.glyph}</span>
              <span className="popFaceTitle">{s.title}</span>
              <span className="popFaceTag">PKG-240018-8831</span>
            </div>
          ))}
          <div className="popFace popFace-bottom" />
        </div>
        </div>
        <div className="popShadow" />
      </div>

      <ol className="popFlow">
        {popSteps.map((s, i) => (
          <li key={s.title}>
            <button
              type="button"
              className={`popStep ${i === active ? "isActive" : ""} ${i < active ? "isDone" : ""}`}
              aria-current={i === active ? "step" : undefined}
              onClick={() => goTo(i)}
            >
              <span className="popStepIndex">0{i + 1}</span>
              <span className="popStepBody">
                <strong>{s.title}</strong>
                <span>{s.desc}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
