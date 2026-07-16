import type { ReactNode } from "react";
import { Reveal } from "./reveal";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description?: ReactNode;
}

/** Hero block used at the top of every inner page. */
export function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  const key = eyebrow.toLowerCase();
  const number = key.includes("project") ? "01" : key.includes("research") || key.includes("publication") ? "02" : key.includes("writing") ? "03" : key.includes("contact") ? "04" : "00";
  const zone = number === "01" ? "projects" : number === "02" ? "research" : number === "03" ? "writing" : number === "04" ? "contact" : "hero";
  return (
    <div data-atlas-zone={zone} className="atlas-page-header relative overflow-hidden border-b border-line">
      {/* Dark-mode lab grid backdrop */}
      <div aria-hidden="true" className="lab-grid pointer-events-none absolute inset-0 hidden dark:block" />
      <div className="container-page relative py-14 sm:py-20 dark:py-20 sm:dark:py-28">
        <Reveal>
          <p className="section-label dark:flex dark:items-center dark:gap-3">
            <span aria-hidden="true" className="mr-2 hidden text-accent-2 dark:inline">
              ▸
            </span>
            {eyebrow}
            <span aria-hidden="true" className="hidden h-px w-20 bg-line-strong dark:block" />
          </p>
          <p aria-hidden="true" className="atlas-page-index absolute -right-2 top-2 hidden font-mono text-[11rem] font-light leading-none tracking-[-.09em] text-ink dark:block sm:-right-10 sm:-top-3 sm:text-[17rem]">{number}</p>
          <h1 className="atlas-page-title relative mt-3 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {title}
          </h1>
          {description && (
            <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-ink-secondary">{description}</p>
          )}
        </Reveal>
      </div>
    </div>
  );
}
