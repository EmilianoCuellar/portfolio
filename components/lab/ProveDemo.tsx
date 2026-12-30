"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "../../lib/gsap";

/* Sample ID with a made-up person. */
const FIELDS = [
  ["Name", "Emiliano Cuellar"],
  ["Date of birth", "08 / 18 / 1993"],
  ["Address", "420 Somewhere Ave, Planet Earth, USA"],
  ["License no.", "S12-345-6789"]
] as const;

const HOLD_MS = 1500;

type P = { x: number; y: number; ox: number; oy: number; tx: number; ty: number; d: number; c: string };

export default function ProveDemo() {
  const area = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const badge = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const values = useRef<(HTMLElement | null)[]>([]);
  const [done, setDone] = useState(false);
  const holding = useRef(false);
  const prog = useRef(0);
  const doneRef = useRef(false);

  // Hold-to-prove progress loop
  useEffect(() => {
    let raf = 0, last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = now - last; last = now;
      if (doneRef.current) return;
      const p0 = prog.current;
      prog.current = holding.current ? Math.min(1, p0 + dt / HOLD_MS) : Math.max(0, p0 - dt / 450);
      if (prog.current !== p0) btn.current?.style.setProperty("--p", String(prog.current));
      if (prog.current >= 1) { doneRef.current = true; holding.current = false; dissolve(); }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dissolve = () => {
    setDone(true);
    const a = area.current!, cv = canvas.current!;
    const reduce = prefersReducedMotion();
    const ar = a.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio, 2);
    cv.width = ar.width * dpr; cv.height = ar.height * dpr;
    const g = cv.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cx = ar.width / 2, cy = ar.height / 2;

    // Rasterize each field's real text and turn its pixels into particles
    const parts: P[] = [];
    values.current.forEach((el, k) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const off = document.createElement("canvas");
      off.width = Math.ceil(r.width) + 4; off.height = Math.ceil(r.height) + 4;
      const og = off.getContext("2d")!;
      og.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      og.textBaseline = "top"; og.fillStyle = "#fff";
      og.fillText(el.textContent || "", 0, 2);
      const d = og.getImageData(0, 0, off.width, off.height).data;
      for (let y = 0; y < off.height; y += 2) for (let x = 0; x < off.width; x += 2) {
        if (d[(y * off.width + x) * 4 + 3] > 120) {
          const ox = r.left - ar.left + x, oy = r.top - ar.top + y;
          parts.push({ x: ox, y: oy, ox, oy, tx: cx + (Math.random() - 0.5) * 60, ty: cy + (Math.random() - 0.5) * 40, d: k * 0.08 + Math.random() * 0.25, c: Math.random() < 0.7 ? "243,237,228" : "255,90,31" });
        }
      }
      el.classList.add("isGone");
    });

    gsap.to(card.current, { opacity: 0.22, filter: "blur(2px)", duration: 0.9, ease: "power2.out" });
    const showBadge = () => gsap.fromTo(badge.current, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.8, ease: "expo.out" });
    if (reduce) { showBadge(); return; }

    const state = { t: 0 };
    gsap.to(state, {
      t: 1, duration: 1.9, ease: "none",
      onUpdate: () => {
        g.clearRect(0, 0, ar.width, ar.height);
        for (const p of parts) {
          const lt = Math.min(1, Math.max(0, (state.t - p.d) / 0.7));
          if (lt <= 0) { g.fillStyle = `rgba(${p.c},.9)`; g.fillRect(p.ox, p.oy, 1.6, 1.6); continue; }
          // scatter outward first, then get pulled into the proof
          const e = lt * lt * (3 - 2 * lt);
          const sx = p.ox + (p.ox - cx) * 0.35 * Math.sin(lt * Math.PI);
          const sy = p.oy - 40 * Math.sin(lt * Math.PI) + (p.oy - cy) * 0.2 * Math.sin(lt * Math.PI);
          p.x = sx + (p.tx - sx) * e; p.y = sy + (p.ty - sy) * e;
          g.fillStyle = `rgba(${p.c},${0.9 * (1 - e * 0.9)})`;
          g.fillRect(p.x, p.y, 1.8, 1.8);
        }
      },
      onComplete: () => { g.clearRect(0, 0, ar.width, ar.height); }
    });
    gsap.delayedCall(1.25, showBadge);
  };

  const reset = () => {
    doneRef.current = false; prog.current = 0; setDone(false);
    btn.current?.style.setProperty("--p", "0");
    values.current.forEach((el) => el?.classList.remove("isGone"));
    gsap.to(card.current, { opacity: 1, filter: "blur(0px)", duration: 0.6 });
    gsap.to(badge.current, { opacity: 0, scale: 0.6, duration: 0.3 });
  };

  const start = (e?: React.PointerEvent) => {
    if (doneRef.current) return;
    if (e) (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    holding.current = true;
  };
  const stop = () => { holding.current = false; };

  return (
    <div className="stage prove">
      <div className="proveCardArea" ref={area}>
        <div className="idCard" ref={card}>
          <div className="idHead"><span className="label">Sample ID · not a real person</span><span className="label"><b>MA</b></span></div>
          <div className="idPhoto" aria-hidden="true" />
          <div className="idFields">
            {FIELDS.map(([k, v], i) => (
              <div className="idField" key={k}>
                <small>{k}</small>
                <b ref={(el) => { values.current[i] = el; }}>{v}</b>
              </div>
            ))}
          </div>
        </div>
        <canvas className="proveCanvas" ref={canvas} aria-hidden="true" />
        <div className="proofBadge" ref={badge} aria-hidden={!done}>
          <b>21+</b>
          <span className="label">Proof valid · 24 hours</span>
        </div>
      </div>

      <div className="proveSide">
        <p className="label">zk-ID · zero-knowledge age check</p>
        <button
          ref={btn}
          type="button"
          className={`holdBtn ${done ? "isDone" : ""}`}
          data-cursor={done ? undefined : "Hold"}
          onPointerDown={start}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
          onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); } }}
          onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") stop(); }}
          onContextMenu={(e) => e.preventDefault()}
          aria-label={done ? "Proof complete" : "Press and hold to prove you are over 21"}
        >
          <svg viewBox="0 0 168 168" aria-hidden="true">
            <circle className="track" cx="84" cy="84" r="78" fill="none" strokeWidth="2" />
            <circle className="fill" cx="84" cy="84" r="78" fill="none" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <span className="holdCore">{done ? "Proven" : "Hold"}<small>{done ? "21+ only" : "to prove"}</small></span>
        </button>
        <ul className="shareList" aria-live="polite">
          <li><span>What the counter learns</span><span className="muted">{done ? "1 fact" : "everything"}</span></li>
          {FIELDS.map(([k]) => (
            <li key={k}><span className={done ? "no" : ""}>{k}</span><span className={done ? "no" : "muted"}>{done ? "hidden" : "shown"}</span></li>
          ))}
          <li><span className={done ? "yes" : "muted"}>Over 21</span><span className={done ? "yes" : "muted"}>{done ? "yes ✓" : "—"}</span></li>
        </ul>
        {done && <button type="button" className="btn btn--sm" onClick={reset} style={{ alignSelf: "flex-start" }}>Run it again</button>}
      </div>
    </div>
  );
}
