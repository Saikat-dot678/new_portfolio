"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { BookOpen, Atom, Sun } from "lucide-react";

const emptySubscribe = () => () => {};
/** True after hydration on the client, false during SSR — lint-clean mounted check. */
function useMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

/**
 * The mode switch between the two identities of the site:
 * light = "Monograph" (academic paper), dark = "Laboratory" (instrument panel).
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();

  // Reserve space before hydration so the header never shifts.
  if (!mounted) {
    return <div className="h-8 w-[3.75rem]" aria-hidden="true" />;
  }

  const isDark = resolvedTheme === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to laboratory (dark) mode";

  const switchTheme = () => {
    const update = () => setTheme(isDark ? "light" : "dark");
    const doc = document as Document & { startViewTransition?: (callback: () => void) => void };
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && doc.startViewTransition) doc.startViewTransition(update);
    else update();
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={label}
      title={isDark ? label : "Laboratory mode"}
      onClick={switchTheme}
      className="group relative inline-flex h-8 w-[3.75rem] items-center rounded-full border border-line-strong bg-surface transition-colors hover:border-accent"
    >
      <Sun size={20} className="hidden dark:block" aria-hidden="true" />
      {/* Sliding thumb */}
      <span
        aria-hidden="true"
        className={`absolute top-1 left-1 dark:hidden flex h-[1.375rem] w-[1.375rem] items-center justify-center rounded-full bg-accent text-background transition-transform duration-300 ease-out ${
          isDark ? "translate-x-[1.75rem]" : "translate-x-0"
        }`}
      >
        {isDark ? <Atom className="h-3.5 w-3.5" /> : <BookOpen className="h-3.5 w-3.5" />}
      </span>
      {/* Resting icons */}
      <span aria-hidden="true" className="flex w-full items-center justify-between px-[7px] dark:hidden">
        <BookOpen className={`h-3.5 w-3.5 transition-opacity ${isDark ? "opacity-40" : "opacity-0"} text-ink-faint`} />
        <Atom className={`h-3.5 w-3.5 transition-opacity ${isDark ? "opacity-0" : "opacity-40"} text-ink-faint`} />
      </span>
    </button>
  );
}
