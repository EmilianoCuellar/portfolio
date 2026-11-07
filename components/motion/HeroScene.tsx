"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion, hasFinePointer } from "../../lib/gsap";

/**
 * Proof of Product network: validator nodes on a sphere send verification pulses
 * into a wireframe "product" cube, which flashes when a pulse lands.
 * Budget: ~6 draw calls. Paused off-screen and in background tabs, GPU resources
 * disposed on unmount, static single frame under prefers-reduced-motion, and the
 * page is unaffected if WebGL fails to start (the CSS backdrop stays).
 */
export default function HeroScene() {
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let disposed = false;
    let teardown = () => {};

    (async () => {
      const THREE = await import("three");
      const el = wrap.current;
      if (disposed || !el) return;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      } catch {
        el.classList.add("isFallback");
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      renderer.setClearColor(0x000000, 0);
      el.appendChild(renderer.domElement);

      const reduce = prefersReducedMotion();
      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x050812, 0.055);
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      camera.position.set(0, 0, 12);

      const root = new THREE.Group();
      scene.add(root);

      // Soft round sprite shared by every point cloud
      const dotCanvas = document.createElement("canvas");
      dotCanvas.width = dotCanvas.height = 64;
      const g = dotCanvas.getContext("2d")!;
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.35, "rgba(255,255,255,0.7)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
      const dot = new THREE.CanvasTexture(dotCanvas);

      // --- The product: wireframe package with a core ---
      const boxGeo = new THREE.BoxGeometry(1.5, 1.5, 1.5);
      const edgeGeo = new THREE.EdgesGeometry(boxGeo);
      const edgeMat = new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.9 });
      const coreGeo = new THREE.OctahedronGeometry(0.5, 0);
      const coreMat = new THREE.MeshBasicMaterial({ color: 0xf472b6, wireframe: true, transparent: true, opacity: 0.9 });
      const product = new THREE.Group();
      product.add(new THREE.LineSegments(edgeGeo, edgeMat), new THREE.Mesh(coreGeo, coreMat));
      root.add(product);

      // --- Validators on a Fibonacci sphere ---
      const N = 110;
      const R = 3.7;
      const nodes: import("three").Vector3[] = [];
      for (let i = 0; i < N; i++) {
        const y = 1 - (i / (N - 1)) * 2;
        const r = Math.sqrt(1 - y * y);
        const th = Math.PI * (3 - Math.sqrt(5)) * i;
        const jitter = 0.85 + ((i * 7919) % 100) / 100 * 0.3;
        nodes.push(new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r).multiplyScalar(R * jitter));
      }
      const nodeGeo = new THREE.BufferGeometry().setFromPoints(nodes);
      const nodeMat = new THREE.PointsMaterial({
        size: 0.16, map: dot, color: 0xd9f4ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
      });
      root.add(new THREE.Points(nodeGeo, nodeMat));

      // Mesh links: each node to its 2 nearest neighbours, every 5th node to the product
      const linkPts: number[] = [];
      nodes.forEach((a, i) => {
        nodes
          .map((b, j) => ({ j, d: a.distanceToSquared(b) }))
          .filter((o) => o.j > i)
          .sort((p, q) => p.d - q.d)
          .slice(0, 2)
          .forEach(({ j }) => linkPts.push(a.x, a.y, a.z, nodes[j].x, nodes[j].y, nodes[j].z));
        if (i % 5 === 0) linkPts.push(a.x, a.y, a.z, 0, 0, 0);
      });
      const linkGeo = new THREE.BufferGeometry();
      linkGeo.setAttribute("position", new THREE.Float32BufferAttribute(linkPts, 3));
      const linkMat = new THREE.LineBasicMaterial({ color: 0x35d4ff, transparent: true, opacity: 0.16 });
      root.add(new THREE.LineSegments(linkGeo, linkMat));

      // --- Verification pulses travelling node -> product ---
      const P = 26;
      const pulsePos = new Float32Array(P * 3);
      const pulseCol = new Float32Array(P * 3);
      const pulses = Array.from({ length: P }, (_, i) => ({
        from: nodes[(i * 37) % N],
        t: Math.random(),
        speed: 0.18 + Math.random() * 0.22
      }));
      const pulseGeo = new THREE.BufferGeometry();
      pulseGeo.setAttribute("position", new THREE.BufferAttribute(pulsePos, 3));
      pulseGeo.setAttribute("color", new THREE.BufferAttribute(pulseCol, 3));
      const pulseMat = new THREE.PointsMaterial({
        size: 0.22, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
      });
      root.add(new THREE.Points(pulseGeo, pulseMat));
      const pink = new THREE.Color(0xf472b6);
      const green = new THREE.Color(0x4ade80);
      const tmp = new THREE.Color();

      // --- Distant dust for depth ---
      const D = 650;
      const dust = new Float32Array(D * 3);
      for (let i = 0; i < D; i++) {
        const v = new THREE.Vector3().randomDirection().multiplyScalar(9 + Math.random() * 22);
        dust.set([v.x, v.y, v.z], i * 3);
      }
      const dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute("position", new THREE.BufferAttribute(dust, 3));
      const dustMat = new THREE.PointsMaterial({
        size: 0.09, map: dot, color: 0x7d8fb3, transparent: true, opacity: 0.55, depthWrite: false
      });
      const dustPts = new THREE.Points(dustGeo, dustMat);
      scene.add(dustPts);

      // --- Sizing: the network sits right of centre on wide screens, centred on narrow ---
      const resize = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        root.position.x = camera.aspect > 1.2 ? 1.25 : 0;
        root.position.y = camera.aspect > 1.2 ? 0.2 : 1.2;
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      // --- Inputs: pointer parallax (fine pointers only) + scroll dolly ---
      const pointer = { x: 0, y: 0 };
      const look = { x: 0, y: 0 };
      const onPointer = (e: PointerEvent) => {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      };
      if (!reduce && hasFinePointer()) window.addEventListener("pointermove", onPointer);

      const scroll = { p: 0 };
      const st = reduce
        ? null
        : ScrollTrigger.create({
            trigger: el.parentElement,
            start: "top top",
            end: "bottom top",
            scrub: true,
            onUpdate: (self) => { scroll.p = self.progress; }
          });

      // --- Render loop on GSAP's ticker; paused when off-screen or tab hidden ---
      let visible = true;
      let flash = 0;
      const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
      io.observe(el);

      const render = (time: number, dt: number) => {
        if (!visible || document.hidden) return;
        const s = Math.min(dt, 50) / 1000;

        product.rotation.x += s * 0.35;
        product.rotation.y += s * 0.5;
        root.rotation.y += s * 0.06;
        dustPts.rotation.y -= s * 0.01;

        for (let i = 0; i < P; i++) {
          const p = pulses[i];
          p.t += s * p.speed;
          if (p.t >= 1) {
            p.t = 0;
            p.from = nodes[Math.floor(Math.random() * N)];
            flash = 1;
          }
          const k = 1 - p.t;
          pulsePos[i * 3] = p.from.x * k;
          pulsePos[i * 3 + 1] = p.from.y * k;
          pulsePos[i * 3 + 2] = p.from.z * k;
          tmp.copy(pink).lerp(green, p.t * p.t);
          pulseCol[i * 3] = tmp.r;
          pulseCol[i * 3 + 1] = tmp.g;
          pulseCol[i * 3 + 2] = tmp.b;
        }
        pulseGeo.attributes.position.needsUpdate = true;
        pulseGeo.attributes.color.needsUpdate = true;

        // A landed pulse = a verified product: the package edges flash green, then settle
        flash *= 0.92;
        edgeMat.color.setHex(0x7dd3fc).lerp(green, flash * 0.8);
        product.scale.setScalar(1 + flash * 0.06);

        look.x += (pointer.x - look.x) * 0.04;
        look.y += (pointer.y - look.y) * 0.04;
        camera.position.x = look.x * 1.1;
        camera.position.y = -look.y * 0.7 + scroll.p * 1.5;
        camera.position.z = 12 - scroll.p * 4.5;
        root.rotation.x = scroll.p * 0.7;
        camera.lookAt(root.position.x * 0.5, root.position.y * 0.5, 0);

        renderer.render(scene, camera);
      };

      if (reduce) {
        render(0, 16);
        renderer.render(scene, camera);
      } else {
        gsap.ticker.add(render);
        gsap.fromTo(renderer.domElement, { opacity: 0 }, { opacity: 1, duration: 1.6, ease: "power2.out" });
      }

      teardown = () => {
        gsap.ticker.remove(render);
        st?.kill();
        io.disconnect();
        ro.disconnect();
        window.removeEventListener("pointermove", onPointer);
        [boxGeo, edgeGeo, coreGeo, nodeGeo, linkGeo, pulseGeo, dustGeo].forEach((x) => x.dispose());
        [edgeMat, coreMat, nodeMat, linkMat, pulseMat, dustMat].forEach((x) => x.dispose());
        dot.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => {
      disposed = true;
      teardown();
    };
  }, []);

  return <div ref={wrap} className="heroScene" aria-hidden="true" />;
}
