"use client";

import Link from "next/link";
import { ArrowUpRight, Atom, AudioLines, KeyRound, Network, Orbit, ShieldCheck } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { Project, ResearchArea } from "@/data/types";

type AtlasArea = ResearchArea & { relatedProjectSlugs?: string[] };

const stageLabels = {
  active: "Active work",
  exploring: "Exploring",
  foundational: "Foundational",
};

const icons: Record<string, typeof Orbit> = {
  "quantum-computing": Atom,
  qkd: KeyRound,
  pqc: ShieldCheck,
  "network-security": Network,
  "scientific-simulation": AudioLines,
};

// Percentage centers shared by the spokes and the buttons, clockwise from the top.
const pentagon = [[50, 13], [80, 39], [72, 80], [28, 80], [20, 39]];
const hexagon = [[50, 12], [80, 31], [80, 69], [50, 88], [20, 69], [20, 31]];
const number = (value: number) => String(value).padStart(2, "0");

export function ResearchConstellation({ areas, projects = [] }: { areas: AtlasArea[]; projects?: Project[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const id = useId();
  if (!areas.length) return null;

  // For other collection sizes or long CMS titles, use the same fluid grid as on phones.
  const positions = areas.length === 5 ? pentagon : hexagon;
  const showMap = positions.length === areas.length && areas.every((area) => area.title.length <= 44);
  const selected = areas[activeIndex] ? activeIndex : 0;

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        next = (index + 1) % areas.length;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        next = (index + areas.length - 1) % areas.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = areas.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    buttons.current[next]?.focus();
  }

  return (
    <div className="research-atlas hidden dark:block">
      <div className="research-atlas__frame">
        <div className="research-atlas__map">
          <div className="research-atlas__legend" aria-hidden="true">
            <span><Orbit size={16} /> Research map</span>
            <span>{number(areas.length)} {areas.length === 1 ? "area" : "areas"}</span>
          </div>
          <div
            className="research-atlas__chart"
            data-orbit={showMap}
            role="tablist"
            aria-label="Research areas"
          >
            {showMap && (
              <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
                <circle cx="50" cy="50" r="37" stroke="currentColor" strokeDasharray="0.4 1" />
                <circle cx="50" cy="50" r="25" stroke="currentColor" />
                {positions.map(([x, y], index) => (
                  <line key={index} x1="50" y1="50" x2={x} y2={y} className={index === selected ? "is-active" : ""} />
                ))}
                <g transform="translate(50 50)" className="research-atlas__core">
                  <circle r="12" fill="var(--surface)" stroke="currentColor" />
                  <circle r="14" stroke="currentColor" strokeDasharray=".18 1.04" strokeWidth="4" />
                  {[0, 60, 120].map((angle) => (
                    <g key={angle} transform={`rotate(${angle})`} stroke={angle ? "var(--accent-2)" : "var(--accent)"}>
                      <ellipse rx="9" ry="3.2" />
                      <circle cx="7.8" cy="1.6" r=".45" fill="white" />
                    </g>
                  ))}
                  <circle r="1.15" fill="var(--accent)" />
                </g>
              </svg>
            )}
            {areas.map((area, index) => {
              const Icon = icons[area.id] ?? Orbit;
              const point = positions[index];
              return (
                <button
                  key={area.id}
                  ref={(node) => { buttons.current[index] = node; }}
                  type="button"
                  role="tab"
                  className="research-atlas__node"
                  style={showMap ? { left: `${point[0]}%`, top: `${point[1]}%` } : undefined}
                  id={`${id}-tab-${index}`}
                  aria-selected={index === selected}
                  aria-controls={`${id}-panel-${index}`}
                  tabIndex={index === selected ? 0 : -1}
                  onFocus={() => setActiveIndex(index)}
                  onClick={() => setActiveIndex(index)}
                  onKeyDown={(event) => navigate(event, index)}
                >
                  <span className="research-atlas__node-index" aria-hidden="true">
                    <Icon size={17} /> {number(index + 1)}
                  </span>
                  {area.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* All panels share one grid cell. Invisible panels still size the track,
            so even the longest note fits without moving the map or following content. */}
        <div className="research-atlas__detail">
          {areas.map((area, index) => {
            const related = area.relatedProjectSlugs
              ?.map((slug) => projects.find((project) => project.slug === slug))
              .filter((project): project is Project => Boolean(project)) ?? [];
            return (
              <div
                key={area.id}
                role="tabpanel"
                id={`${id}-panel-${index}`}
                aria-labelledby={`${id}-tab-${index}`}
                className="research-atlas__panel"
                inert={index !== selected}
                tabIndex={0}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="section-label">Area {number(index + 1)}</span>
                  <span className="research-atlas__status" data-stage={area.status}>{stageLabels[area.status]}</span>
                </div>
                <h3 className="mt-5 font-display text-2xl font-semibold leading-tight tracking-tight text-ink text-balance sm:text-3xl">{area.title}</h3>
                <p className="mt-4 border-l-2 border-accent/60 pl-3 text-sm leading-relaxed text-accent-strong">{area.question}</p>
                <p className="mt-4 text-sm leading-relaxed text-ink-secondary">{area.description}</p>
                <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Research topics">
                  {area.topics.map((topic) => <li key={topic} className="research-atlas__topic">{topic}</li>)}
                </ul>
                <div className="mt-auto pt-6">
                  {related.length > 0 && (
                    <div className="mb-4 border-t border-line pt-4">
                      <p className="meta-label">Related systems</p>
                      <ul className="mt-2">
                        {related.map((project) => (
                          <li key={project.slug}>
                            <Link href={`/projects/${project.slug}`} className="flex items-center justify-between gap-3 py-1.5 text-sm text-ink-secondary transition-colors hover:text-accent">
                              {project.title}<ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <Link href={`/research#${area.id}`} className="atlas-case-link">Read research note <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
