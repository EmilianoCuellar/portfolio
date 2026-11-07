"use client";

import { useMemo, useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "../../lib/gsap";

/* Illustrative data only: products, counts and SKUs are made up for the demo. */
type Zone = "floor" | "back" | "vault";
type Item = {
  sku: string;
  name: string;
  size: string;
  flowerGrams: number; // counts toward the flower limit; 0 = tracked against another limit
  stock: Record<Zone, number>;
  par: number;
};

const START: Item[] = [
  { sku: "FL-BD-35", name: "Blue Dream", size: "3.5 g flower", flowerGrams: 3.5, stock: { floor: 6, back: 18, vault: 40 }, par: 4 },
  { sku: "PR-GG-1", name: "Ganja Gang Pre-Roll", size: "1 g pre-roll", flowerGrams: 1, stock: { floor: 9, back: 24, vault: 60 }, par: 6 },
  { sku: "FL-WC-14", name: "Wedding Cake", size: "14 g flower", flowerGrams: 14, stock: { floor: 2, back: 6, vault: 12 }, par: 2 },
  { sku: "VP-LR-05", name: "Live Resin Cart", size: "0.5 g vape", flowerGrams: 0, stock: { floor: 5, back: 10, vault: 30 }, par: 3 }
];

const ZONES: { id: Zone; label: string }[] = [
  { id: "floor", label: "Sales floor" },
  { id: "back", label: "Backstock" },
  { id: "vault", label: "Vault" }
];

const LIMIT_G = 56.7; // 2 oz flower, the Massachusetts adult-use daily limit used as the store's baseline
const DEVICES = ["POS 1", "Floor iPad", "Vault laptop"];
const clock = () => new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

export default function ColonyDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<Item[]>(START);
  const [zone, setZone] = useState<Zone>("floor");
  const [ticket, setTicket] = useState<Record<string, number>>({});
  const [saleNo, setSaleNo] = useState(1042);
  const [log, setLog] = useState<{ t: string; msg: string }[]>([]);

  const bySku = useMemo(() => Object.fromEntries(items.map((i) => [i.sku, i])), [items]);
  const totals = useMemo(
    () => ({
      floor: items.reduce((n, i) => n + i.stock.floor, 0),
      back: items.reduce((n, i) => n + i.stock.back, 0),
      vault: items.reduce((n, i) => n + i.stock.vault, 0)
    }),
    [items]
  );
  const flower = Object.entries(ticket).reduce((g, [sku, n]) => g + bySku[sku].flowerGrams * n, 0);
  const lines = Object.entries(ticket).filter(([, n]) => n > 0);

  const { contextSafe } = useGSAP({ scope: root });

  /** Sends a stock chip through the isometric stack: from a slab (or out of the store). */
  const flyChip = contextSafe((from: Zone, to: Zone | "out", count: number) => {
    const reduce = prefersReducedMotion();
    gsap.fromTo(".colDevice", { borderColor: "rgba(53,212,255,0.6)", color: "#e8faff" }, {
      borderColor: "rgba(255,255,255,0.1)", color: "#96a3bd", duration: 1.2, stagger: 0.12, ease: "power2.out"
    });
    if (reduce) return;
    const z: Record<Zone, number> = { floor: 128, back: 64, vault: 0 };
    const stack = root.current!.querySelector(".isoStack")!;
    for (let k = 0; k < Math.min(count, 6); k++) {
      const chip = document.createElement("span");
      chip.className = `isoChip ${to === "out" ? "isSale" : "isMove"}`;
      stack.appendChild(chip);
      const tl = gsap.timeline({ delay: k * 0.07, onComplete: () => chip.remove() });
      tl.fromTo(chip, { z: z[from] + 14, x: 0, y: 0, opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.18 });
      if (to === "out") {
        tl.to(chip, { z: z[from] + 70, x: 150, y: -40, duration: 0.7, ease: "power2.in" })
          .to(chip, { opacity: 0, duration: 0.2 }, "-=0.2");
      } else {
        tl.to(chip, { z: z[to] + 60, duration: 0.35, ease: "power2.out" })
          .to(chip, { z: z[to] + 14, duration: 0.35, ease: "bounce.out" })
          .to(chip, { opacity: 0, duration: 0.2 });
      }
    }
    gsap.fromTo(`.isoSlab-${to === "out" ? from : to}`, { "--glow": 1 }, { "--glow": 0, duration: 1.2, ease: "power2.out" });
  });

  const push = (msg: string) => setLog((l) => [{ t: clock(), msg }, ...l].slice(0, 10));

  const canAdd = (it: Item) =>
    (ticket[it.sku] ?? 0) < it.stock.floor && flower + it.flowerGrams <= LIMIT_G + 1e-9;
  const add = (it: Item) => canAdd(it) && setTicket((t) => ({ ...t, [it.sku]: (t[it.sku] ?? 0) + 1 }));
  const remove = (sku: string) =>
    setTicket((t) => {
      const next = { ...t };
      if ((next[sku] ?? 0) <= 1) delete next[sku];
      else next[sku] -= 1;
      return next;
    });

  const completeSale = () => {
    if (!lines.length) return;
    const units = lines.reduce((n, [, q]) => n + q, 0);
    setItems((prev) => prev.map((it) => (ticket[it.sku] ? { ...it, stock: { ...it.stock, floor: it.stock.floor - ticket[it.sku] } } : it)));
    push(`Sale #${saleNo} · ${lines.map(([s, n]) => `−${n} ${bySku[s].name}`).join(", ")}`);
    flyChip("floor", "out", units);
    setSaleNo((n) => n + 1);
    setTicket({});
    setZone("floor");
  };

  const restock = (it: Item) => {
    const n = Math.min(5, it.stock.back);
    if (!n) return;
    setItems((prev) => prev.map((x) => (x.sku === it.sku ? { ...x, stock: { ...x.stock, floor: x.stock.floor + n, back: x.stock.back - n } } : x)));
    push(`Moved ${n} ${it.name} · backstock → floor`);
    flyChip("back", "floor", n);
  };

  const reset = () => {
    setItems(START);
    setTicket({});
    setSaleNo(1042);
    setLog([]);
  };

  const status = (it: Item) => {
    if (it.stock.floor === 0) return <span className="popStatus popStatusPink">Out</span>;
    if (it.stock.floor <= it.par) return <span className="popStatus colStatusAmber">Low</span>;
    return <span className="popStatus popStatusGreen">OK</span>;
  };

  return (
    <div className="colDemo" ref={root} aria-label="Interactive ColonyOS and Colony POS demo">
      <div className="colTop">
        <span className="previewLabel">Colony · Fyre Ants · live</span>
        <span className="colDevices" aria-label="Devices in sync">
          {DEVICES.map((d) => <span key={d} className="colDevice">{d}</span>)}
        </span>
      </div>

      <div className="colGrid">
        {/* Isometric store: vault, backstock, floor stacked in 3D */}
        <div className="isoWrap">
          <div className="isoStack" aria-hidden="true">
            {(["vault", "back", "floor"] as Zone[]).map((z) => (
              <button
                key={z}
                type="button"
                tabIndex={-1}
                className={`isoSlab isoSlab-${z} ${zone === z ? "isActive" : ""}`}
                onClick={() => setZone(z)}
              >
                <span className="isoTop">
                  <span className="isoLabel">{ZONES.find((x) => x.id === z)!.label}</span>
                  <b className="isoCount">{totals[z]}</b>
                </span>
              </button>
            ))}
          </div>
          <div className="colZones" role="group" aria-label="Inventory zone">
            {ZONES.map((z) => (
              <button key={z.id} type="button" aria-pressed={zone === z.id} onClick={() => setZone(z.id)} className="filterChip">
                {z.label} · {totals[z.id]}
              </button>
            ))}
          </div>
        </div>

        <div className="colStock">
          <div className="colPaneTitle"><strong>ColonyOS</strong><span>{ZONES.find((x) => x.id === zone)!.label}</span></div>
          <table className="colTable">
            <thead>
              <tr><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">{zone === "floor" ? "Status" : ""}</th></tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.sku}>
                  <td><strong>{it.name}</strong><small>{it.sku} · {it.size}</small></td>
                  <td className="colQty">{it.stock[zone]}</td>
                  <td>
                    {zone === "floor" && (
                      <span className="colRowActions">
                        {status(it)}
                        {it.stock.floor <= it.par && (
                          <button type="button" className="colMini" onClick={() => restock(it)} disabled={!it.stock.back}>Restock</button>
                        )}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="colPos">
          <div className="colPaneTitle"><strong>Colony POS</strong><span>Ticket #{saleNo}</span></div>
          <div className="colMenu">
            {items.map((it) => (
              <button key={it.sku} type="button" onClick={() => add(it)} disabled={!canAdd(it)}>
                <strong>{it.name}</strong>
                <small>{it.size} · {it.stock.floor - (ticket[it.sku] ?? 0)} left</small>
              </button>
            ))}
          </div>
          <ul className="colTicket" aria-live="polite">
            {lines.length === 0 && <li className="muted">Tap a product to ring it up</li>}
            {lines.map(([sku, n]) => (
              <li key={sku}>
                <span>{n} × {bySku[sku].name}</span>
                <button type="button" onClick={() => remove(sku)} aria-label={`Remove one ${bySku[sku].name}`}>−</button>
              </li>
            ))}
          </ul>
          <div className="colLimit">
            <div><span>Flower vs. daily limit</span><span>{flower.toFixed(1)} / {LIMIT_G} g</span></div>
            <div className="zkProgressBar" role="meter" aria-label="Flower on ticket versus 2 ounce daily limit"
              aria-valuemin={0} aria-valuemax={LIMIT_G} aria-valuenow={Number(flower.toFixed(1))}>
              <div className="colLimitFill" style={{ transform: `scaleX(${Math.min(1, flower / LIMIT_G)})` }} />
            </div>
            <small className="muted">Vapes and concentrates are tracked against their own limits.</small>
          </div>
          <div className="colActions">
            <button type="button" className="zkPrimaryBtn" onClick={completeSale} disabled={!lines.length}>Complete sale</button>
            <button type="button" className="zkGhostBtn" onClick={reset}>Reset</button>
          </div>
        </div>
      </div>

      <ol className="colFeed" aria-label="Sync log">
        {log.length === 0 && <li><span>Connected · 3 devices in sync</span></li>}
        {log.map((l, i) => <li key={i}><time>{l.t}</time><span>{l.msg}</span></li>)}
      </ol>
    </div>
  );
}
