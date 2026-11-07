"use client";

import { useState } from "react";
import Image from "next/image";

type Props = { n: number; traits: [string, string][]; label?: string };

/** NFT tile that flips in 3D to show its traits. Hover on desktop, tap anywhere. */
export default function FlipTile({ n, traits, label = "Ganja Gang" }: Props) {
  const [flipped, setFlipped] = useState(false);
  return (
    <button
      type="button"
      className={`panel flipTile ${flipped ? "isFlipped" : ""}`}
      aria-pressed={flipped}
      aria-label={`${label} #${1000 + n}: ${flipped ? "hide" : "show"} traits`}
      onClick={() => setFlipped((f) => !f)}
    >
      <span className="flipInner">
        <span className="flipFace flipFront">
          <span className="miniBadge">#{1000 + n}</span>
          <Image src={`/images/ganja-gang/${n}.webp`} alt="" fill sizes="(max-width: 760px) 100vw, 25vw" />
        </span>
        <span className="flipFace flipBack">
          <span className="previewLabel">{label} #{1000 + n}</span>
          <span className="flipTraits">
            {traits.map(([k, v]) => (
              <span key={k}><small>{k}</small><b>{v}</b></span>
            ))}
          </span>
          <span className="flipHint">Tap to flip back</span>
        </span>
      </span>
    </button>
  );
}
