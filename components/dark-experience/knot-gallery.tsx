"use client";

import dynamic from "next/dynamic";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState, useSyncExternalStore } from "react";

const subscribe = () => () => {};
const KnotCanvas = dynamic(() => import("./knot-canvas").then((m) => m.KnotCanvas), { ssr: false });
const knots = ["Trefoil knot", "Figure-eight knot", "Cinquefoil knot"];

export function KnotGallery() {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const { resolvedTheme } = useTheme();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(true);
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPaused(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  return (
    <figure className="knot" aria-label="Interactive mathematical knots">
      <div className="knot-stage">
        <svg viewBox="0 0 500 500" fill="none" className="knot-guides" aria-hidden="true">
          <circle cx="250" cy="250" r="225" strokeDasharray="1 4" />
          {[0,90,180,270].map((angle) => (
            <g key={angle} transform={`rotate(${angle} 250 250)`}>
              <path d="M244 25h12 M250 19v12 M55 60h10 M60 55v10" />
              <path d="M245 5h10" stroke="var(--accent)" />
            </g>
          ))}
        </svg>
        <div className="knot-object" style={{ backgroundImage: available ? "none" : `url(/images/knot-${index}.webp)` }}>
          {mounted && resolvedTheme === "dark" && <KnotCanvas index={index} paused={paused} onAvailable={setAvailable} />}
          {available && <span className="knot-hint" aria-hidden="true">Drag to rotate</span>}
        </div>
      </div>
      <figcaption>
        <span className="folio-label" aria-live="polite"><span>Fig. 0{index + 1}</span> {knots[index]}</span>
        <div className="knot-tools">
          <button type="button" aria-label="Previous knot" onClick={() => setIndex((index+knots.length-1)%knots.length)}><ArrowLeft /></button>
          {available && <button type="button" aria-label={paused ? "Play rotation" : "Pause rotation"} onClick={() => setPaused(!paused)}>{paused ? <Play size={14} /> : <Pause size={14} />}</button>}
          <button type="button" aria-label="Next knot" onClick={() => setIndex((index+1)%knots.length)}><ArrowRight /></button>
        </div>
      </figcaption>
    </figure>
  );
}
