"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger, SplitText, prefersReducedMotion } from "../../lib/gsap";

/**
 * Site-wide motion layer, driven by data attributes so page components stay server components:
 *   data-split          headline: masked line-by-line reveal (SplitText)
 *   data-reveal         element: 3D tilt-up reveal on scroll
 *   data-reveal-stagger container: same reveal, applied to each child with a stagger
 *   data-count          number: counts up from 0 when it enters the viewport
 *   data-tilt="n"       card: 3D tilt toward the pointer (max n degrees); children use --z for depth
 *   data-magnetic       button: pulled toward the pointer
 *   data-parallax="n"   decorative layer: drifts n% while scrolling
 * Everything is skipped under prefers-reduced-motion; pointer effects need a fine pointer.
 */
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const lenisRef = useRef<Lenis | null>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const covering = useRef(false);
  const firstLoad = useRef(true);

  /* ---------- Smooth scroll (Lenis) synced with ScrollTrigger ---------- */
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, autoRaf: false });
    lenisRef.current = lenis;
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, []);

  const scrollToHash = (hash: string, immediate = false) => {
    const el = document.querySelector(decodeURIComponent(hash));
    if (!el) return false;
    if (lenisRef.current) lenisRef.current.scrollTo(el as HTMLElement, { offset: -96, immediate });
    else el.scrollIntoView({ behavior: immediate ? "auto" : "smooth" });
    return true;
  };

  /* ---------- Page transition: curtain covers on click, uncovers on the new route ---------- */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;

      // Same page: smooth-scroll to the anchor instead of reloading.
      if (url.pathname === window.location.pathname) {
        if (url.hash) {
          e.preventDefault();
          if (scrollToHash(url.hash)) history.pushState(null, "", url.hash);
        }
        return;
      }
      if (prefersReducedMotion() || !curtainRef.current || covering.current) return;

      e.preventDefault(); // next/link sees defaultPrevented and steps aside
      covering.current = true;
      gsap.timeline()
        .set(curtainRef.current, { visibility: "visible", transformOrigin: "50% 100%" })
        .fromTo(curtainRef.current, { scaleY: 0 }, { scaleY: 1, duration: 0.32, ease: "power3.in" })
        .fromTo(curtainRef.current.querySelector(".curtainMark"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.2 }, "-=0.12")
        .add(() => router.push(url.pathname + url.search + url.hash));
      // Safety net: never leave the screen covered.
      window.setTimeout(() => uncover(), 4000);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const uncover = () => {
    const c = curtainRef.current;
    if (!c || !covering.current) return;
    covering.current = false;
    gsap.timeline()
      .set(c, { transformOrigin: "50% 0%" })
      .to(c.querySelector(".curtainMark"), { opacity: 0, duration: 0.15 })
      .to(c, { scaleY: 0, duration: 0.6, ease: "expo.inOut" }, "<0.05")
      .set(c, { visibility: "hidden" });
  };

  /* ---------- Per-route effects ---------- */
  useEffect(() => {
    // New route: reset scroll (or go to the hash), then lift the curtain.
    if (!firstLoad.current) {
      const hash = window.location.hash;
      if (!(hash && scrollToHash(hash, true))) {
        lenisRef.current?.scrollTo(0, { immediate: true });
        window.scrollTo(0, 0);
      }
    }
    firstLoad.current = false;
    requestAnimationFrame(() => uncover());

    const mm = gsap.matchMedia();
    const cleanups: Array<() => void> = [];

    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        fine: "(hover: hover) and (pointer: fine)"
      },
      (ctx) => {
        const { motion, fine } = ctx.conditions as { motion: boolean; fine: boolean };
        if (!motion) return;

        // Headlines: masked line reveal
        gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
          SplitText.create(el, {
            type: "lines",
            mask: "lines",
            linesClass: "splitLine",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 105,
                rotateX: -35,
                transformOrigin: "50% 100%",
                duration: 1.05,
                ease: "expo.out",
                stagger: 0.09,
                scrollTrigger: { trigger: el, start: "top 92%", once: true }
              })
          });
        });

        // 3D tilt-up reveals, batched so things entering together stagger together
        const targets = gsap.utils.toArray<HTMLElement>("[data-reveal], [data-reveal-stagger] > *");
        if (targets.length) {
          gsap.set(targets, { autoAlpha: 0 });
          ScrollTrigger.batch(targets, {
            start: "top 90%",
            once: true,
            onEnter: (batch) =>
              gsap.fromTo(
                batch,
                { autoAlpha: 0, y: 56, rotateX: -12, transformPerspective: 1200, transformOrigin: "50% 0%" },
                { autoAlpha: 1, y: 0, rotateX: 0, duration: 1.1, ease: "expo.out", stagger: 0.09, clearProps: "transform,transformPerspective" }
              )
          });
        }

        // Count-ups
        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          const raw = el.dataset.count || el.textContent || "0";
          const target = parseFloat(raw.replace(/[^0-9.]/g, "")) || 0;
          const decimals = (raw.split(".")[1] || "").replace(/\D/g, "").length;
          const suffix = el.dataset.suffix || "";
          const fmt = (n: number) =>
            n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
          const state = { n: 0 };
          el.textContent = fmt(0);
          gsap.to(state, {
            n: target,
            duration: 1.6,
            ease: "power3.out",
            onUpdate: () => { el.textContent = fmt(state.n); },
            scrollTrigger: { trigger: el, start: "top 95%", once: true }
          });
        });

        // Scroll parallax on decorative layers only
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          gsap.fromTo(el, { yPercent: -Number(el.dataset.parallax || 8) }, {
            yPercent: Number(el.dataset.parallax || 8),
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true }
          });
        });

        if (!fine) return;

        // 3D tilt toward the pointer (+ glare via CSS vars)
        gsap.utils.toArray<HTMLElement>("[data-tilt]").forEach((card) => {
          const max = Number(card.dataset.tilt || 8);
          gsap.set(card, { transformPerspective: 900, transformStyle: "preserve-3d" });
          const rx = gsap.quickTo(card, "rotationX", { duration: 0.5, ease: "power3.out" });
          const ry = gsap.quickTo(card, "rotationY", { duration: 0.5, ease: "power3.out" });
          const move = (e: PointerEvent) => {
            const r = card.getBoundingClientRect(); // recomputed each move so scrolling never desyncs it
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            ry(px * max * 2);
            rx(-py * max * 2);
            card.style.setProperty("--gx", `${(px + 0.5) * 100}%`);
            card.style.setProperty("--gy", `${(py + 0.5) * 100}%`);
          };
          const enter = () => card.classList.add("isTilting");
          const leave = () => { rx(0); ry(0); card.classList.remove("isTilting"); };
          card.addEventListener("pointermove", move);
          card.addEventListener("pointerenter", enter);
          card.addEventListener("pointerleave", leave);
          cleanups.push(() => {
            card.removeEventListener("pointermove", move);
            card.removeEventListener("pointerenter", enter);
            card.removeEventListener("pointerleave", leave);
          });
        });

        // Magnetic buttons (1–2 focal CTAs per screen)
        gsap.utils.toArray<HTMLElement>("[data-magnetic]").forEach((el) => {
          const x = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.45)" });
          const y = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.45)" });
          const move = (e: PointerEvent) => {
            const r = el.getBoundingClientRect();
            x((e.clientX - r.left - r.width / 2) * 0.3);
            y((e.clientY - r.top - r.height / 2) * 0.3);
          };
          const leave = () => { x(0); y(0); };
          el.addEventListener("pointermove", move);
          el.addEventListener("pointerleave", leave);
          cleanups.push(() => {
            el.removeEventListener("pointermove", move);
            el.removeEventListener("pointerleave", leave);
          });
        });
      }
    );

    // Re-measure pins/triggers once images and fonts settle.
    const refresh = () => ScrollTrigger.refresh();
    const t = window.setTimeout(refresh, 400);
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);

    return () => {
      window.clearTimeout(t);
      window.removeEventListener("load", refresh);
      cleanups.forEach((fn) => fn());
      mm.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <>
      {children}
      <div ref={curtainRef} className="curtain" aria-hidden="true">
        <div className="curtainMark">
          <span className="brandMark">EC</span>
        </div>
      </div>
    </>
  );
}
