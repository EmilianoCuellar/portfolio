"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ScrollTrigger, prefersReducedMotion } from "../../lib/gsap";

/**
 * The colony: a few thousand ember particles on ONE draw call that assemble into the name.
 * Cursor = pheromone: particles scatter and swirl around it, then walk back home.
 * Click = shockwave. Scroll = the swarm blows apart toward the camera.
 * Paused off-screen / in hidden tabs; static formation under reduced motion; the real <h1>
 * is always in the DOM and becomes visible if WebGL can't start.
 */
export default function SwarmHero() {
  const wrap = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    let disposed = false;
    let teardown = () => {};

    (async () => {
      const THREE = await import("three");
      const el = wrap.current;
      if (disposed || !el) return;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
      } catch {
        return; // h1 stays visible
      }
      const dpr = Math.min(window.devicePixelRatio, 1.75);
      renderer.setPixelRatio(dpr);
      el.appendChild(renderer.domElement);
      name.current?.classList.add("isLive");

      const reduce = prefersReducedMotion();
      const scene = new THREE.Scene();
      const fov = 35;
      const camera = new THREE.PerspectiveCamera(fov, 1, 1, 6000);

      let W = el.clientWidth, H = el.clientHeight;
      const N = W < 760 ? 3000 : 6800;

      const pos = new Float32Array(N * 3);
      const home = new Float32Array(N * 3);
      const vel = new Float32Array(N * 3);
      const seed = new Float32Array(N * 4); // explode dir xyz + phase
      const col = new Float32Array(N * 3);

      const palette = [[1, 0.353, 0.122], [1, 0.702, 0.278], [0.953, 0.929, 0.894]];
      for (let i = 0; i < N; i++) {
        const r = Math.random();
        const c = palette[r < 0.58 ? 0 : r < 0.82 ? 1 : 2];
        const shade = 0.75 + Math.random() * 0.25;
        col.set([c[0] * shade, c[1] * shade, c[2] * shade], i * 3);
        const v = new THREE.Vector3().randomDirection();
        v.z = Math.abs(v.z) + 0.4; // mostly toward the camera when it explodes
        seed.set([v.x, v.y, v.z, Math.random() * Math.PI * 2], i * 4);
        pos.set([(Math.random() - 0.5) * W * 1.6, (Math.random() - 0.5) * H * 1.6, (Math.random() - 0.5) * 800], i * 3);
      }

      // Sample the name from the real display font so the swarm spells it exactly.
      const sample = async () => {
        try { await document.fonts.load('800 120px "Syne"'); } catch {}
        const c = document.createElement("canvas");
        c.width = W; c.height = H;
        const g = c.getContext("2d")!;
        // Fit the name to the real glyph widths: one line when it stays large, two lines otherwise.
        const fam = 'Syne, "Arial Black", sans-serif';
        g.font = `800 100px ${fam}`;
        const wFull = g.measureText("EMILIANO CUELLAR").width;
        const wLine = g.measureText("EMILIANO").width;
        const oneFs = Math.min((W * 0.88 / wFull) * 100, H * 0.26);
        const twoFs = Math.min((W * 0.86 / wLine) * 100, H * 0.2);
        const two = oneFs < twoFs * 0.8;
        const fs = two ? twoFs : oneFs;
        g.fillStyle = "#fff";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = `800 ${fs}px ${fam}`;
        const cy = H * 0.44;
        if (two) {
          g.fillText("EMILIANO", W / 2, cy - fs * 0.5);
          g.fillText("CUELLAR", W / 2, cy + fs * 0.5);
        } else {
          g.fillText("EMILIANO CUELLAR", W / 2, cy);
        }
        const data = g.getImageData(0, 0, W, H).data;
        const pts: number[] = [];
        const step = Math.max(2, Math.round(Math.sqrt((W * H * 0.06) / N)));
        for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) {
          if (data[(y * W + x) * 4 + 3] > 128) pts.push(x, y);
        }
        const count = pts.length / 2;
        for (let i = 0; i < N; i++) {
          const k = Math.floor(Math.random() * count);
          const jx = (Math.random() - 0.5) * step * 0.9, jy = (Math.random() - 0.5) * step * 0.9;
          home[i * 3] = pts[k * 2] - W / 2 + jx;
          home[i * 3 + 1] = -(pts[k * 2 + 1] - H / 2) + jy;
          home[i * 3 + 2] = (Math.random() - 0.5) * 40;
        }
      };

      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(col, 3));

      const spriteCanvas = document.createElement("canvas");
      spriteCanvas.width = spriteCanvas.height = 32;
      const sg = spriteCanvas.getContext("2d")!;
      const grad = sg.createRadialGradient(16, 16, 0, 16, 16, 16);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.5, "rgba(255,255,255,.55)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      sg.fillStyle = grad; sg.fillRect(0, 0, 32, 32);
      const sprite = new THREE.CanvasTexture(spriteCanvas);

      const mat = new THREE.PointsMaterial({
        size: W < 760 ? 3 : 3.2, sizeAttenuation: false, map: sprite, vertexColors: true,
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
      });
      const points = new THREE.Points(geo, mat);
      scene.add(points);

      const resize = () => {
        W = el.clientWidth; H = el.clientHeight;
        renderer.setSize(W, H, false);
        camera.aspect = W / H;
        camera.position.z = (H / 2) / Math.tan(THREE.MathUtils.degToRad(fov / 2)); // z=0 plane maps 1:1 to CSS px
        camera.updateProjectionMatrix();
      };
      resize();
      await sample();
      if (disposed) return;

      // --- Inputs ---
      const mouse = { x: 99999, y: 99999, active: false, last: 0 };
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        mouse.x = e.clientX - r.left - W / 2;
        mouse.y = -(e.clientY - r.top - H / 2);
        mouse.active = true;
        mouse.last = performance.now();
      };
      const onLeave = () => { mouse.active = false; mouse.x = mouse.y = 99999; };
      const onDown = (e: PointerEvent) => {
        onMove(e);
        for (let i = 0; i < N; i++) {
          const dx = pos[i * 3] - mouse.x, dy = pos[i * 3 + 1] - mouse.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < 320) {
            const f = (1 - d / 320) * 26;
            vel[i * 3] += (dx / d) * f; vel[i * 3 + 1] += (dy / d) * f; vel[i * 3 + 2] += f * 0.8 * Math.random();
          }
        }
      };
      const section = el.parentElement!;
      if (!reduce) {
        section.addEventListener("pointermove", onMove);
        section.addEventListener("pointerleave", onLeave);
        section.addEventListener("pointerdown", onDown);
      }

      const scroll = { p: 0 };
      const st = reduce ? null : ScrollTrigger.create({
        trigger: section, start: "top top", end: "bottom top", scrub: true,
        onUpdate: (s) => { scroll.p = s.progress; }
      });

      let ro: ResizeObserver | null = null;
      let rt = 0;
      ro = new ResizeObserver(() => {
        window.clearTimeout(rt);
        rt = window.setTimeout(async () => { resize(); await sample(); }, 180);
      });
      ro.observe(el);

      let visible = true;
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
      io.observe(el);

      // Assemble after the preloader lifts
      let alive = (window as unknown as { __colonyReady?: boolean }).__colonyReady === true;
      const onReady = () => { alive = true; };
      window.addEventListener("colony:ready", onReady);
      const failsafe = window.setTimeout(onReady, 2200);

      let raf = 0, lastT = performance.now();
      const R = W < 760 ? 120 : 170;
      const tick = (now: number) => {
        raf = requestAnimationFrame(tick);
        const steps = Math.min(4, Math.max(1, Math.round((now - lastT) / 16.67)));
        lastT = now;
        if (!visible || document.hidden) return;
        for (let s = 0; s < steps; s++) step(now);
        geo.attributes.position.needsUpdate = true;
        mat.opacity = 1 - scroll.p * 0.85;
        renderer.render(scene, camera);
      };
      // One fixed 60 Hz physics step; slow frames run several, so the swarm settles at the same speed everywhere.
      const step = (now: number) => {
        const t = now / 1000;
        const ex = scroll.p * scroll.p * 1400;
        const K = alive ? 0.016 : 0.0006;
        const mouseOn = mouse.active && now - mouse.last < 2500;
        for (let i = 0; i < N; i++) {
          const i3 = i * 3, i4 = i * 4;
          const ph = seed[i4 + 3];
          const hx = home[i3] + seed[i4] * ex + Math.sin(t * 0.7 + ph) * 1.6;
          const hy = home[i3 + 1] + seed[i4 + 1] * ex + Math.cos(t * 0.6 + ph) * 1.6;
          const hz = home[i3 + 2] + seed[i4 + 2] * ex;
          let ax = (hx - pos[i3]) * K, ay = (hy - pos[i3 + 1]) * K;
          const az = (hz - pos[i3 + 2]) * K;
          if (mouseOn) {
            const dx = pos[i3] - mouse.x, dy = pos[i3 + 1] - mouse.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < R * R) {
              const d = Math.sqrt(d2) || 1, f = 1 - d / R;
              ax += (dx / d) * f * 2.4 - (dy / d) * f * 1.6; // push + swirl, like ants routing around a finger
              ay += (dy / d) * f * 2.4 + (dx / d) * f * 1.6;
            }
          }
          vel[i3] = vel[i3] * 0.88 + ax;
          vel[i3 + 1] = vel[i3 + 1] * 0.88 + ay;
          vel[i3 + 2] = vel[i3 + 2] * 0.88 + az;
          pos[i3] += vel[i3]; pos[i3 + 1] += vel[i3 + 1]; pos[i3 + 2] += vel[i3 + 2];
        }
      };

      if (reduce) {
        pos.set(home);
        geo.attributes.position.needsUpdate = true;
        renderer.render(scene, camera);
      } else {
        raf = requestAnimationFrame(tick);
      }

      teardown = () => {
        cancelAnimationFrame(raf);
        window.clearTimeout(failsafe);
        window.removeEventListener("colony:ready", onReady);
        section.removeEventListener("pointermove", onMove);
        section.removeEventListener("pointerleave", onLeave);
        section.removeEventListener("pointerdown", onDown);
        st?.kill(); io.disconnect(); ro?.disconnect();
        geo.dispose(); mat.dispose(); sprite.dispose(); renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => { disposed = true; teardown(); };
  }, []);

  return (
    <section className="hero" aria-label="Introduction">
      <div className="swarm" ref={wrap} aria-hidden="true" />
      <div className="heroName">
        <h1 ref={name} className="display">Emiliano<br />Cuellar</h1>
      </div>
      <div className="heroFoot">
        <p><strong>Product engineer.</strong> I build systems that behave like a colony: many small parts, one living whole.</p>
        <div className="heroHint" aria-hidden="true">
          <span className="scrollLine" />
          <span className="label">Move · click · scroll</span>
        </div>
        <Link href="#index" className="heroSkip label">Skip to the work ↓</Link>
      </div>
    </section>
  );
}
