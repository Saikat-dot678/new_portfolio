"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LockKeyhole, Menu, X } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import type { NavigationDoc } from "@/lib/content/schemas";
import { cn } from "@/lib/utils";

export function SiteHeader({ profileName, navigation }: { profileName: string; navigation: NavigationDoc[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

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

  // Lock body scroll while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      className={cn(
        "atlas-site-header sticky top-0 z-50 border-b backdrop-blur-md transition-[border-color,box-shadow] duration-300",
        scrolled ? "border-line" : "border-transparent",
      )}
      style={{ backgroundColor: "var(--header-bg)" }}
    >
      <div className="container-wide flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="atlas-brand group flex min-w-0 items-baseline gap-2.5 font-display text-[1.0625rem] font-semibold tracking-tight text-ink"
        >
          <span className="truncate dark:hidden">{profileName}</span>
          <span className="hidden items-center gap-2 dark:flex">
            <span className="font-mono text-[.625rem] font-normal uppercase tracking-[.16em] text-accent">SYS</span>
            <span className="h-3 w-px bg-line-strong" aria-hidden="true" />
            <span className="truncate font-mono text-xs font-medium uppercase tracking-[.09em]">{profileName}</span>
          </span>
          {/* Light: journal-style rule · Dark: lab status dot */}
          <span className="hidden font-mono text-[0.625rem] font-normal uppercase tracking-[0.16em] text-ink-faint sm:inline dark:hidden">
            Portfolio
          </span>
          <span className="hidden items-center gap-1.5 font-mono text-[0.625rem] font-normal uppercase tracking-[0.16em] text-accent sm:dark:inline-flex">
            <span className="inline-block h-1.5 w-1.5 animate-pulse-soft rounded-full bg-accent" aria-hidden="true" />
            Live
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {navigation.filter((item) => item.showDesktop).map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "atlas-nav-link rounded px-3 py-2 text-sm transition-colors",
                "dark:font-mono dark:text-[0.6875rem] dark:uppercase dark:tracking-[0.12em]",
                isActive(item.href)
                  ? "text-accent"
                  : "text-ink-secondary hover:text-ink dark:hover:text-accent-strong",
              )}
            >
              <span className="mr-1.5 hidden text-[.5rem] text-ink-faint dark:inline">{String(index + 1).padStart(2, "0")}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            aria-label="Open admin panel"
            title="Open admin panel"
            className="atlas-admin-link hidden h-9 w-9 items-center justify-center rounded border border-line text-ink-faint transition-colors hover:border-accent hover:text-accent lg:inline-flex"
          >
            <LockKeyhole className="h-3.5 w-3.5" />
          </Link>
          <ThemeToggle />
          <button
            type="button"
            className="atlas-menu-button inline-flex h-9 w-9 items-center justify-center rounded border border-line text-ink lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation */}
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="atlas-mobile-nav border-t border-line bg-background lg:hidden"
        >
          <ul className="container-wide flex h-[calc(100dvh-4rem)] flex-col gap-1 overflow-y-auto py-6">
            {navigation.filter((item) => item.showMobile).map((item, i) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "atlas-mobile-link flex items-baseline gap-3 rounded px-2 py-3 text-lg font-medium transition-colors",
                    "dark:font-mono dark:text-base dark:uppercase dark:tracking-[0.08em]",
                    isActive(item.href) ? "text-accent" : "text-ink hover:text-accent",
                  )}
                >
                  <span className="font-mono text-xs text-ink-faint">0{i + 1}</span>
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="mt-4 border-t border-line pt-4">
              <Link href="/admin" className="flex items-center gap-3 rounded px-2 py-3 text-sm font-medium text-ink-secondary hover:text-accent">
                <LockKeyhole className="h-4 w-4" /> Open admin panel
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
