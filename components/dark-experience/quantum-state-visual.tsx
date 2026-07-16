"use client";

import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const StateField = dynamic(() => import("./quantum-state-field").then((module) => module.QuantumStateField), {
  ssr: false,
});

const emptySubscribe = () => () => {};

/**
 * Hero visual with three states:
 * - Server render / no JS: static SVG state-portrait (always meaningful).
 * - Mounted in dark mode: live canvas (lazy-loaded, pauses off-screen,
 *   static frame under reduced motion via useCanvasAnimation).
 * - Light mode: nothing (the whole dark tree is display:none anyway).
 */
export function QuantumStateVisual() {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  if (mounted && resolvedTheme === "dark") return <StateField />;
  return <StaticStatePortrait />;
}

/** Static fallback: Bloch-orbit geometry as plain SVG. */
function StaticStatePortrait() {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
      <circle cx="200" cy="200" r="130" fill="none" stroke="rgba(151,173,199,.22)" strokeWidth="1" />
      <ellipse cx="200" cy="200" rx="130" ry="38" fill="none" stroke="rgba(126,232,248,.3)" strokeWidth="1" />
      <ellipse cx="200" cy="200" rx="130" ry="38" fill="none" stroke="rgba(159,155,255,.22)" strokeWidth="1" transform="rotate(65 200 200)" />
      <ellipse cx="200" cy="200" rx="130" ry="38" fill="none" stroke="rgba(159,155,255,.22)" strokeWidth="1" transform="rotate(-65 200 200)" />
      <line x1="200" y1="200" x2="278" y2="126" stroke="rgba(199,247,255,.85)" strokeWidth="1.5" />
      <circle cx="278" cy="126" r="4" fill="rgba(212,250,255,.95)" />
      <text x="192" y="52" fill="rgba(169,190,211,.6)" fontSize="11" fontFamily="monospace">|0⟩</text>
      <text x="192" y="362" fill="rgba(169,190,211,.6)" fontSize="11" fontFamily="monospace">|1⟩</text>
      <text x="290" y="116" fill="rgba(106,225,242,.75)" fontSize="11" fontFamily="monospace">|ψ⟩</text>
    </svg>
  );
}
