"use client";

import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

/**
 * Lazy, theme-gated loaders for the canvas visuals.
 * The heavy components are only downloaded and mounted in dark mode,
 * after hydration — light mode pays zero cost for them.
 */
const QuantumFieldLazy = dynamic(() => import("./quantum-field").then((m) => m.QuantumField), {
  ssr: false,
});
const BlochSphereLazy = dynamic(() => import("./bloch-sphere").then((m) => m.BlochSphere), {
  ssr: false,
});

const emptySubscribe = () => () => {};

function useIsDark() {
  const { resolvedTheme } = useTheme();
  // True after hydration, false during SSR — lint-clean mounted check.
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  return mounted && resolvedTheme === "dark";
}

export function DarkQuantumField({ className }: { className?: string }) {
  const isDark = useIsDark();
  if (!isDark) return null;
  return (
    <div className={className} aria-hidden="true">
      <QuantumFieldLazy />
    </div>
  );
}

export function DarkBlochSphere({ className }: { className?: string }) {
  const isDark = useIsDark();
  if (!isDark) return null;
  return (
    <div className={className} aria-hidden="true">
      <BlochSphereLazy />
    </div>
  );
}
