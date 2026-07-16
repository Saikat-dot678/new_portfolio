"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useId, useRef, useState } from "react";
import type { Project, ResearchArea } from "@/data/types";

type AtlasArea = ResearchArea & { relatedProjectSlugs?: string[]; featured?: boolean };

const stageLabels: Record<string, string> = {
  active: "Active work",
  exploring: "Exploring",
  foundational: "Foundational",
};

/* Node centers in % of the map. Kept ≥16% from every edge so a focused node's
   card (≈9rem wide, centered on the point) never clips against the frame. */
const positions = [
  { x: 18, y: 28 },
  { x: 46, y: 14 },
  { x: 76, y: 26 },
  { x: 80, y: 62 },
  { x: 50, y: 82 },
  { x: 20, y: 66 },
];

export function ResearchConstellation({ areas, projects = [], compact = false }: { areas: AtlasArea[]; projects?: Project[]; compact?: boolean }) {
  const visible = areas.slice(0, 6);
  const [activeIndex, setActiveIndex] = useState(0);
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const detailId = useId();
  const active = visible[activeIndex];
  const related = active?.relatedProjectSlugs
    ?.map((slug) => projects.find((project) => project.slug === slug))
    .filter((project): project is Project => Boolean(project)) ?? [];

  if (!active) return null;

  function selectWithKeyboard(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    const keyMap: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    const direction = keyMap[event.key];
    if (!direction) return;
    event.preventDefault();
    const next = (index + direction + visible.length) % visible.length;
    setActiveIndex(next);
    buttons.current[next]?.focus();
  }

  function move(event: React.PointerEvent<HTMLDivElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(pointer: coarse)").matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--atlas-map-x", `${((event.clientX - box.left) / box.width - 0.5) * 7}px`);
    event.currentTarget.style.setProperty("--atlas-map-y", `${((event.clientY - box.top) / box.height - 0.5) * 7}px`);
  }

  return (
    <div className={`research-atlas hidden dark:block ${compact ? "research-atlas--compact" : ""}`}>
      <div className="research-atlas__frame" onPointerMove={move} onPointerLeave={(event) => { event.currentTarget.style.removeProperty("--atlas-map-x"); event.currentTarget.style.removeProperty("--atlas-map-y"); }}>
        <div className="research-atlas__map" aria-label="Interactive map of research areas">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <g>
              {/* Hub-and-spoke only: the ring lines between neighbours crossed the
                  center and read as visual noise, so each area connects to the core. */}
              {visible.map((_, index) => <line key={`core-${index}`} x1="50" y1="48" x2={positions[index].x} y2={positions[index].y} className={index === activeIndex ? "is-active" : "research-atlas__spoke"} />)}
              <circle cx="50" cy="48" r="8" className="research-atlas__core" />
              <circle cx="50" cy="48" r=".8" className="research-atlas__core-dot" />
            </g>
          </svg>

          <div className="research-atlas__core-label" aria-hidden="true"><span>Research map</span><span>{String(visible.length).padStart(2, "0")} areas</span></div>
          {visible.map((area, index) => {
            const point = positions[index];
            return (
              <button
                key={area.id}
                ref={(node) => { buttons.current[index] = node; }}
                type="button"
                className="research-atlas__node"
                style={{ left: `${point.x}%`, top: `${point.y}%` }}
                aria-pressed={index === activeIndex}
                aria-controls={detailId}
                onFocus={() => setActiveIndex(index)}
                onPointerEnter={() => setActiveIndex(index)}
                onClick={() => setActiveIndex(index)}
                onKeyDown={(event) => selectWithKeyboard(event, index)}
              >
                <span className="research-atlas__node-index">Q{String(index + 1).padStart(2, "0")}</span>
                <span className="research-atlas__node-dot" aria-hidden="true" />
                <span className="research-atlas__node-label">{area.title}</span>
              </button>
            );
          })}
        </div>

        <aside id={detailId} className="research-atlas__detail" aria-live="polite">
          <div className="flex items-center justify-between gap-4">
            <span className="font-mono text-[.625rem] uppercase tracking-[.16em] text-accent">Area {String(activeIndex + 1).padStart(2, "0")}</span>
            <span className="research-atlas__status"><span aria-hidden="true" />{stageLabels[active.status] ?? active.status}</span>
          </div>
          <h3 className="mt-6 font-display text-2xl font-semibold leading-tight tracking-[-.035em] text-ink sm:text-3xl">{active.title}</h3>
          <p className="mt-4 font-mono text-xs leading-relaxed text-accent-strong">“{active.question}”</p>
          <p className="mt-5 text-sm leading-[1.75] text-ink-secondary">{active.description}</p>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Research topics">
            {active.topics.map((topic) => <li key={topic} className="research-atlas__topic">{topic}</li>)}
          </ul>
          {related.length > 0 && (
            <div className="mt-7 border-t border-line/70 pt-5">
              <p className="meta-label">Related systems</p>
              <ul className="mt-3 space-y-2">
                {related.map((project) => <li key={project.slug}><Link href={`/projects/${project.slug}`} className="group flex items-center justify-between gap-3 text-sm text-ink-secondary transition-colors hover:text-accent"><span>{project.title}</span><ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /></Link></li>)}
              </ul>
            </div>
          )}
          <Link href={`/research#${active.id}`} className="atlas-case-link mt-7">Read research note <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
        </aside>
      </div>
      <p className="mt-4 font-mono text-[.6rem] uppercase tracking-[.12em] text-ink-faint">Tab or arrow keys move between areas · Enter follows links in the detail panel</p>
    </div>
  );
}
