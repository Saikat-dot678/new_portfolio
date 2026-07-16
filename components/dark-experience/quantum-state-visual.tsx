"use client";

import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const StateField = dynamic(() => import("./quantum-state-field").then((module) => module.QuantumStateField), {
  ssr: false,
});

const emptySubscribe = () => () => {};

export function QuantumStateVisual() {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  if (!mounted || resolvedTheme !== "dark") return null;
  return <StateField />;
}
