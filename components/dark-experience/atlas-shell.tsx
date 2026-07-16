"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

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

/**
 * A single decorative system behind every public dark-mode route.
 * Root CSS variables are updated directly so scroll/pointer feedback never
 * causes React renders; all listeners and observers are scoped and cleaned up.
 */
export function AtlasShell() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarsePointer = window.matchMedia("(pointer: coarse)");
    let frame = 0;

    root.dataset.atlasZone = zoneForPath(pathname);

    const updateScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        root.style.setProperty("--atlas-progress", String(Math.min(window.scrollY / scrollable, 1)));
        frame = 0;
      });
    };

    const updatePointer = (event: PointerEvent) => {
      if (reducedMotion.matches || coarsePointer.matches) return;
      root.style.setProperty("--atlas-pointer-x", `${(event.clientX / window.innerWidth) * 100}%`);
      root.style.setProperty("--atlas-pointer-y", `${(event.clientY / window.innerHeight) * 100}%`);
    };

    const zones = [...document.querySelectorAll<HTMLElement>("[data-atlas-zone]")];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) root.dataset.atlasZone = (visible.target as HTMLElement).dataset.atlasZone ?? "hero";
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
      root.style.removeProperty("--atlas-progress");
      root.style.removeProperty("--atlas-pointer-x");
      root.style.removeProperty("--atlas-pointer-y");
      delete root.dataset.atlasZone;
    };
  }, [pathname]);

  return (
    <div className="atlas-shell pointer-events-none fixed inset-0 z-0 hidden overflow-hidden dark:block" aria-hidden="true">
      <div className="atlas-shell__glow" />
      <div className="atlas-shell__grid" />
      <svg className="atlas-shell__paths" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
        <path d="M-90 760 C 250 760, 220 220, 560 220 S 890 690, 1180 530 S 1430 130, 1700 180" />
        <path d="M180 -80 V190 H410 V440 H770 V720 H1080 V970 H1390 V1110" />
        <path d="M-80 420 H250 L350 320 H690 L790 420 H1130 L1250 300 H1710" />
        <g>
          <circle cx="410" cy="440" r="4" />
          <circle cx="790" cy="420" r="4" />
          <circle cx="1080" cy="720" r="4" />
          <circle cx="1250" cy="300" r="4" />
        </g>
      </svg>
      <div className="atlas-shell__coordinates font-mono">ψ / RESEARCH FIELD · 22.57°N 88.36°E</div>
      <div className="atlas-shell__progress" />
      <div className="atlas-shell__vignette" />
    </div>
  );
}
