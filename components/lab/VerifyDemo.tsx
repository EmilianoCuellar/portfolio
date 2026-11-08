"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../../lib/gsap";

/* Illustrative: package IDs, node count and hashes are generated for the demo. */
const NEED = 12;
const hex = (n: number) => Array.from({ length: n }, () => "0123456789abcdef"[Math.floor(Math.random() * 16)]).join("");
const pkgId = () => `PKG-${240000 + Math.floor(Math.random() * 9999)}-${1000 + Math.floor(Math.random() * 8999)}`;

type Ant = { from: number; t: number; speed: number; wob: number; verify: boolean };

export default function VerifyDemo() {
  const field = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pkg = useRef<HTMLDivElement>(null);
  const [confirms, setConfirms] = useState(0);
  const [running, setRunning] = useState(false);
  const [id, setId] = useState("PKG-240018-8831");
  const [ledger, setLedger] = useState<string[]>([]);
  const blockRef = useRef(18342);
  const api = useRef<{ verify: () => void } | null>(null);
  const confirmsRef = useRef(0);

  useEffect(() => {
    const cv = canvas.current!, f = field.current!, box = pkg.current!;
    const g = cv.getContext("2d")!;
    const reduce = prefersReducedMotion();
    let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio, 2);
    let nodes: { x: number; y: number; lit: number }[] = [];
    const ants: Ant[] = [];

    const layout = () => {
      W = f.clientWidth; H = f.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cx = W / 2, cy = H / 2;
      nodes = Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * Math.PI * 2 + (i % 2) * 0.09;
        const rr = 0.78 + ((i * 37) % 10) / 45;
        return { x: cx + Math.cos(a) * (W * 0.42) * rr, y: cy + Math.sin(a) * (H * 0.4) * rr, lit: 0 };
      });
    };
    layout();
    const ro = new ResizeObserver(layout); ro.observe(f);

    // Ambient traffic: a few ants always wander toward the package
    for (let i = 0; i < 14; i++) ants.push({ from: Math.floor(Math.random() * 28), t: Math.random(), speed: 0.12 + Math.random() * 0.1, wob: Math.random() * 6, verify: false });

    // --- Drag to rotate the 3D package (with inertia) ---
    let rx = -18, ry = 32, vx = 0, vy = 0.15, dragging = false, lx = 0, ly = 0;
    const scene = box.parentElement!;
    const down = (e: PointerEvent) => { dragging = true; lx = e.clientX; ly = e.clientY; scene.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      vy = (e.clientX - lx) * 0.5; vx = -(e.clientY - ly) * 0.5;
      ry += vy; rx += vx; lx = e.clientX; ly = e.clientY;
    };
    const up = () => { dragging = false; };
    scene.addEventListener("pointerdown", down);
    scene.addEventListener("pointermove", move);
    scene.addEventListener("pointerup", up);
    scene.addEventListener("pointercancel", up);

    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(f);

    let raf = 0, last = performance.now();
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (!visible || document.hidden) { last = now; return; }
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const cx = W / 2, cy = H / 2;

      if (!dragging) { vx *= 0.94; vy = vy * 0.96 + 0.15 * 0.04; rx += vx; ry += vy; rx += (-18 - rx) * 0.02; }
      box.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;

      g.clearRect(0, 0, W, H);
      // edges
      g.lineWidth = 1;
      nodes.forEach((n) => {
        g.strokeStyle = `rgba(255,179,71,${0.07 + n.lit * 0.35})`;
        g.beginPath(); g.moveTo(n.x, n.y);
        g.quadraticCurveTo((n.x + cx) / 2 + (cy - n.y) * 0.15, (n.y + cy) / 2 + (n.x - cx) * 0.15, cx, cy);
        g.stroke();
      });
      // nodes
      nodes.forEach((n) => {
        n.lit *= 0.97;
        g.fillStyle = n.lit > 0.05 ? `rgba(124,227,139,${0.4 + n.lit * 0.6})` : "rgba(243,237,228,.35)";
        g.beginPath(); g.arc(n.x, n.y, 3 + n.lit * 3, 0, Math.PI * 2); g.fill();
      });
      // ants
      for (let i = ants.length - 1; i >= 0; i--) {
        const a = ants[i];
        a.t += dt * a.speed * (a.verify ? 2.6 : 1);
        if (a.t < 0) continue;
        const n = nodes[a.from];
        if (a.t >= 1) {
          if (a.verify) {
            ants.splice(i, 1);
            confirmsRef.current = Math.min(NEED, confirmsRef.current + 1);
            setConfirms(confirmsRef.current);
            if (confirmsRef.current >= NEED) finish();
            continue;
          }
          a.t = 0; a.from = Math.floor(Math.random() * nodes.length);
          continue;
        }
        const t = a.t, it = 1 - t;
        const mx = (n.x + cx) / 2 + (cy - n.y) * 0.15, my = (n.y + cy) / 2 + (n.x - cx) * 0.15;
        let x = it * it * n.x + 2 * it * t * mx + t * t * cx;
        let y = it * it * n.y + 2 * it * t * my + t * t * cy;
        x += Math.sin(now / 90 + a.wob) * 1.6; y += Math.cos(now / 110 + a.wob) * 1.6;
        g.fillStyle = a.verify ? "#ff5a1f" : "rgba(255,179,71,.55)";
        g.beginPath(); g.ellipse(x, y, a.verify ? 3.2 : 2, a.verify ? 1.8 : 1.3, Math.atan2(cy - y, cx - x), 0, Math.PI * 2); g.fill();
        if (a.verify) { g.fillStyle = "rgba(255,90,31,.18)"; g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.fill(); }
      }
    };

    let finished = false;
    const finish = () => {
      if (finished) return; finished = true;
      box.classList.add("isVerified");
      const h = "0x" + hex(8) + "…" + hex(4);
      const b = blockRef.current++;
      setLedger((l) => [`#${b} · ${h} · verified`, ...l].slice(0, 3));
      setRunning(false);
    };

    api.current = {
      verify: () => {
        finished = false; confirmsRef.current = 0; setConfirms(0); setRunning(true);
        box.classList.remove("isVerified");
        const picks = [...nodes.keys()].sort(() => Math.random() - 0.5).slice(0, NEED);
        if (reduce) { confirmsRef.current = NEED; setConfirms(NEED); finish(); return; }
        picks.forEach((p, k) => {
          nodes[p].lit = 1;
          ants.push({ from: p, t: -k * 0.06, speed: 0.32 + Math.random() * 0.12, wob: Math.random() * 6, verify: true });
        });
      }
    };

    if (reduce) { draw(performance.now()); cancelAnimationFrame(raf); } else raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      scene.removeEventListener("pointerdown", down); scene.removeEventListener("pointermove", move);
      scene.removeEventListener("pointerup", up); scene.removeEventListener("pointercancel", up);
    };
  }, []);

  const verified = confirms >= NEED && !running;
  const onVerify = () => {
    if (verified) setId(pkgId());
    api.current?.verify();
  };

  return (
    <div className="stage verify">
      <div className="stageBar">
        <span className="stageHint">Dazed Blockchain · Proof of Product</span>
        <span className={`statusPill ${verified ? "isOk" : running ? "isLive" : ""}`} aria-live="polite">
          {verified ? "Verified on-chain" : running ? "Collecting proofs" : "Unverified package"}
        </span>
      </div>
      <div className="verifyField" ref={field}>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="pkgScene" data-cursor="Drag" aria-label="3D package. Drag to rotate.">
          <div className="pkg" ref={pkg}>
            <div className="pkgFace pkgFace--front"><span>{id}</span><b>Blue Dream</b><span>3.5 g · Flower</span><span className="stripe" /></div>
            <div className="pkgFace pkgFace--right"><span>Metrc tag</span><b>1A4…8831</b><span className="stripe" /></div>
            <div className="pkgFace pkgFace--back"><span>Batch</span><b>GG-0420</b><span>Fyre Ants · Vault A</span></div>
            <div className="pkgFace pkgFace--left"><span>PAL</span><b>Ganja Gang</b><span>#1002 linked</span></div>
            <div className="pkgFace pkgFace--top"><span>Dazed</span><b>PoP</b><span>{verified ? "Sealed ✓" : "Pending"}</span></div>
            <div className="pkgFace pkgFace--bottom" />
          </div>
        </div>
      </div>
      <div className="verifyFoot">
        <div className="confirms" aria-live="polite">{String(confirms).padStart(2, "0")}<small>/ {NEED} validators</small></div>
        <ul className="ledger" aria-label="Ledger">
          {ledger.length === 0 && <li style={{ color: "var(--muted)" }}>No blocks yet. Press verify.</li>}
          {ledger.map((l) => <li key={l}>Block {l.split(" · ")[0]} · <span className="hash">{l.split(" · ")[1]}</span> · {l.split(" · ")[2]}</li>)}
        </ul>
        <button type="button" className="btn btn--ember" onClick={onVerify} disabled={running}>
          {verified ? "Verify another" : running ? "Verifying…" : "Verify package"}
        </button>
      </div>
    </div>
  );
}
