"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function useClock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const fmt = () => new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/New_York" });
    setT(fmt());
    const id = setInterval(() => setT(fmt()), 15000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export default function Nav() {
  const t = useClock();
  return (
    <header className="nav">
      <nav className="navIn" aria-label="Primary">
        <Link href="/" className="logo" aria-label="Emiliano Cuellar, home">EC<sup>°</sup></Link>
        <ul className="navLinks">
          <li><Link href="/#lab">Lab</Link></li>
          <li><Link href="/#index">Work</Link></li>
          <li><Link href="/#about">About</Link></li>
          <li><Link href="/#contact">Contact</Link></li>
        </ul>
        <span className="navClock">Easthampton, MA · {t}</span>
      </nav>
    </header>
  );
}
