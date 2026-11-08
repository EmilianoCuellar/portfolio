"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "../../lib/gsap";
import { projects } from "../../lib/projects";

/** Work list; on fine pointers a preview card follows the cursor and skews with its velocity. */
export default function WorkIndex() {
  const pv = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || !pv.current) return;
    const el = pv.current;
    const x = gsap.quickTo(el, "x", { duration: reduce ? 0 : 0.6, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: reduce ? 0 : 0.6, ease: "power3.out" });
    const rot = gsap.quickTo(el, "rotation", { duration: 0.6, ease: "power3.out" });
    const sk = gsap.quickTo(el, "skewX", { duration: 0.6, ease: "power3.out" });
    let lx = 0;
    const move = (e: PointerEvent) => {
      x(e.clientX); y(e.clientY);
      if (!reduce) { const v = gsap.utils.clamp(-30, 30, e.clientX - lx); rot(v * 0.25); sk(v * -0.2); }
      lx = e.clientX;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useEffect(() => {
    if (!pv.current) return;
    gsap.to(pv.current, { opacity: active >= 0 ? 1 : 0, scale: active >= 0 ? 1 : 0.7, duration: 0.45, ease: "expo.out" });
  }, [active]);

  return (
    <section className="index" id="index" aria-labelledby="index-title">
      <div className="wrap">
        <div className="indexHead">
          <h2 className="h2" id="index-title" data-split>Index</h2>
          <p className="label">05 projects · hover to preview</p>
        </div>
        <ul className="indexList" onPointerLeave={() => setActive(-1)}>
          {projects.map((p, i) => (
            <li className="indexRow" key={p.slug} onPointerEnter={() => setActive(i)}>
              <Link href={p.href} data-cursor="View" {...(p.external ? { target: "_blank", rel: "noreferrer" } : {})}>
                <span className="num">{p.num}</span>
                <span className="name">{p.name}</span>
                <span className="kind">{p.kind}</span>
                <span className="stat label">{p.status}{p.external ? " ↗" : ""}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="preview" ref={pv} aria-hidden="true">
        {projects.map((p, i) => (
          <div key={p.slug} className={`previewSlide ${i === active ? "isOn" : ""}`}>
            {p.pv === "img"
              ? <Image src="/images/ganja-gang/3.webp" alt="" width={680} height={480} />
              : <div className={`pv pv--${p.pv}`}><b>{p.glyph}</b><span>{p.name}</span></div>}
          </div>
        ))}
      </div>
    </section>
  );
}
