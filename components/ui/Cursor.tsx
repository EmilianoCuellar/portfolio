"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "../../lib/gsap";

/**
 * Two-part cursor: a precise dot and a lagging ring (difference-blended so it reads on any surface).
 * Context labels come from data-cursor="View|Drag|Hold|Copy" on any element.
 * Only on fine pointers with motion allowed; the native cursor stays everywhere else.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const ok = window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnabled(ok);
  }, []);

  useEffect(() => {
    if (!enabled || !dot.current || !ring.current) return;
    document.documentElement.classList.add("hasCursor");
    const d = dot.current, r = ring.current;
    const dx = gsap.quickTo(d, "x", { duration: 0.08, ease: "power3.out" });
    const dy = gsap.quickTo(d, "y", { duration: 0.08, ease: "power3.out" });
    const rx = gsap.quickTo(r, "x", { duration: 0.45, ease: "power3.out" });
    const ry = gsap.quickTo(r, "y", { duration: 0.45, ease: "power3.out" });

    const move = (e: PointerEvent) => {
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
      d.classList.remove("cursorHidden"); r.classList.remove("cursorHidden");
    };
    const over = (e: PointerEvent) => {
      const t = e.target as Element | null;
      const tagged = t?.closest?.("[data-cursor]") as HTMLElement | null;
      const interactive = t?.closest?.("a, button, [role='button'], input, textarea, select");
      const text = tagged?.dataset.cursor || "";
      setLabel(text);
      r.classList.toggle("hasLabel", !!text);
      r.classList.toggle("isHover", !text && !!interactive);
      d.classList.toggle("cursorHidden", !!text);
    };
    const down = () => r.classList.add("isDown");
    const up = () => r.classList.remove("isDown");
    const leave = () => { d.classList.add("cursorHidden"); r.classList.add("cursorHidden"); };

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      document.documentElement.classList.remove("hasCursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <div ref={ring} className="cursorRing cursorHidden" aria-hidden="true"><span className="cursorLabel">{label}</span></div>
      <div ref={dot} className="cursorDot cursorHidden" aria-hidden="true" />
    </>
  );
}
