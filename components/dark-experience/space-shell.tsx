"use client";

import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useSyncExternalStore } from "react";

const routeZones: Record<string, string> = {
  "/projects": "projects",
  "/research": "research",
  "/writing": "writing",
  "/contact": "contact",
  "/publications": "research",
  "/experience": "projects",
  "/about": "hero",
};

function zoneForPath(pathname: string) {
  return Object.entries(routeZones).find(([path]) => pathname.startsWith(path))?.[1] ?? "hero";
}

const emptySubscribe = () => () => {};

/**
 * The single dark-mode background system: a zone-tinted field, a dot lattice,
 * and film grain. It stamps `data-zone` on <html> from the section in view and
 * mirrors pointer position / scroll progress into CSS variables so nothing
 * here ever causes a React render. All listeners attach only in dark mode and
 * are removed on theme switch or unmount.
 */
export function SpaceShell() {
  const pathname = usePathname();
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const isDark = mounted && resolvedTheme === "dark";

  useEffect(() => {
    if (!isDark) return;
    const root = document.documentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarsePointer = window.matchMedia("(pointer: coarse)");
    let frame = 0;

    root.dataset.zone = zoneForPath(pathname);

    const updateScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        root.style.setProperty("--scroll-progress", String(Math.min(window.scrollY / scrollable, 1)));
        frame = 0;
      });
    };

    const updatePointer = (event: PointerEvent) => {
      if (reducedMotion.matches || coarsePointer.matches) return;
      root.style.setProperty("--pointer-x", `${(event.clientX / window.innerWidth) * 100}%`);
      root.style.setProperty("--pointer-y", `${(event.clientY / window.innerHeight) * 100}%`);
    };

    const zones = [...document.querySelectorAll<HTMLElement>("[data-zone]")].filter((el) => el !== root);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) root.dataset.zone = (visible.target as HTMLElement).dataset.zone ?? "hero";
      },
      { rootMargin: "-28% 0px -45%", threshold: [0.05, 0.2, 0.5] },
    );

    zones.forEach((zone) => observer.observe(zone));
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("pointermove", updatePointer, { passive: true });

    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("pointermove", updatePointer);
      root.style.removeProperty("--scroll-progress");
      root.style.removeProperty("--pointer-x");
      root.style.removeProperty("--pointer-y");
      delete root.dataset.zone;
    };
  }, [pathname, isDark]);

  if (!isDark) return null;

  return (
    <div className="space-shell pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="space-shell__field" />
      <div className="space-shell__lattice" />
      <div className="space-shell__grain" />
    </div>
  );
}
