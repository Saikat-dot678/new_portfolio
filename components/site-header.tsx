"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LockKeyhole, Menu, X } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import type { NavigationDoc } from "@/lib/content/schemas";
import { buildNavigation, findActiveNav } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function SiteHeader({ profileName, navigation }: { profileName: string; navigation: NavigationDoc[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Centralized indexed navigation — one source of truth for header + mobile.
  const navItems = buildNavigation(navigation);
  const active = findActiveNav(pathname, navItems);
  const isActive = (href: string) => active?.href === href;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu on navigation (state adjustment during render,
  // per the React docs pattern — avoids an effect-driven cascading render).
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

  // Lock background scroll and support Escape while the menu is open. The
  // toggle button (which becomes the ✕) keeps focus, so closing restores it.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header
      className={cn(
        "site-header sticky top-0 z-50 border-b backdrop-blur-md transition-[border-color] duration-300",
        scrolled ? "border-line" : "border-transparent",
      )}
      style={{ backgroundColor: "var(--header-bg)" }}
    >
      <div className="container-wide relative flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="group flex min-w-0 items-baseline gap-2.5 dark:items-center font-display text-[1.0625rem] font-semibold tracking-tight text-ink"
        >
          <svg viewBox="0 0 36 36" className="hidden size-8 shrink-0 text-accent dark:block" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
            {[0,30,60,90,120,150].map((angle) => <ellipse key={angle} cx="18" cy="18" rx="16" ry="6" transform={`rotate(${angle} 18 18)`} />)}
          </svg>
          <span className="truncate">{profileName}</span>
          <span className="hidden font-mono text-[0.625rem] font-normal uppercase tracking-[0.16em] text-ink-faint sm:inline dark:sm:hidden">
            Portfolio
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {navItems.filter((item) => item.showInHeader).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={cn(
                "nav-link rounded px-3 py-2 text-sm transition-colors",
                isActive(item.href)
                  ? "text-accent"
                  : "text-ink-secondary hover:text-ink dark:hover:text-accent-strong",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/admin"
            aria-label="Open admin panel"
            title="Open admin panel"
            className="hidden h-9 w-9 items-center justify-center rounded border border-line text-ink-faint transition-colors hover:border-accent hover:text-accent lg:inline-flex dark:lg:hidden"
          >
            <LockKeyhole className="h-3.5 w-3.5" />
          </Link>
          <ThemeToggle />
          <button
            ref={menuButtonRef}
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded border border-line text-ink lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation */}
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-line bg-background lg:hidden"
        >
          <ul className="container-wide scrollbar-hidden flex max-h-[calc(100dvh-4rem)] flex-col gap-1 overflow-y-auto py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            {navItems.filter((item) => item.showInMobile).map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className={cn(
                    "flex min-h-11 items-baseline gap-3 rounded px-2 py-3 text-lg font-medium transition-colors",
                    "dark:font-mono dark:text-base dark:uppercase dark:tracking-[0.08em]",
                    isActive(item.href) ? "text-accent" : "text-ink hover:text-accent",
                  )}
                >
                  <span aria-hidden="true" className="font-mono text-xs text-ink-faint">{item.index}</span>
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="mt-4 border-t border-line pt-4">
              <Link href="/admin" className="flex min-h-11 items-center gap-3 rounded px-2 py-3 text-sm font-medium text-ink-secondary hover:text-accent">
                <LockKeyhole className="h-4 w-4" /> Open admin panel
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
