"use client";

import { useState } from "react";
import { useClock } from "../ui/Nav";

const EMAIL = "ecuellar818@yahoo.com";

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const t = useClock();
  const copy = async () => {
    try { await navigator.clipboard.writeText(EMAIL); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    catch { window.location.href = `mailto:${EMAIL}`; }
  };
  return (
    <footer className="contact" id="contact">
      <div className="wrap">
        <p className="label" style={{ marginBottom: 28 }}><b>●</b> Contact</p>
        <h2 className="contactBig" data-split>Let&rsquo;s build <span className="ember">something</span> that runs on a Tuesday.</h2>
        <div className="contactRow">
          <button type="button" className="copyBtn" onClick={copy} data-magnetic data-cursor="Copy" aria-live="polite">
            {copied ? "Copied to clipboard" : EMAIL}
            <small>{copied ? "✓" : "click to copy"}</small>
          </button>
          <ul className="socials">
            <li><a href={`mailto:${EMAIL}`}>Email</a></li>
            <li><a href="https://www.linkedin.com/in/emiliano-cuellar/" target="_blank" rel="noreferrer">LinkedIn ↗</a></li>
            <li><a href="https://x.com/zkMilli" target="_blank" rel="noreferrer">X ↗</a></li>
            <li><a href="https://www.ganjagang.xyz/" target="_blank" rel="noreferrer">Ganja Gang ↗</a></li>
          </ul>
        </div>
        <div className="foot">
          <span>© {new Date().getFullYear()} Emiliano Cuellar</span>
          <span>Easthampton, MA · {t}</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
