import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { SocialIcon } from "./icons";
import type { PublicProfile } from "@/lib/content/public-site";
import type { NavigationDoc, SettingsData } from "@/lib/content/schemas";
import { buildNavigation } from "@/lib/navigation";

export function SiteFooter({ profile, navigation, settings }: { profile: PublicProfile; navigation: NavigationDoc[]; settings: SettingsData }) {
  // Same centralized index source as the header — they cannot disagree.
  const navItems = buildNavigation(navigation);
  return (
    <footer data-zone="contact" className="mt-24 border-t border-line dark:mt-0 dark:bg-surface">
      <div className="container-wide flex flex-col gap-8 py-12 sm:flex-row sm:items-start sm:justify-between dark:hidden">
        <div className="max-w-sm">
          <p className="font-display text-base font-semibold text-ink">{profile.name}</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-faint">
            Quantum computing · cryptography · scientific software.
            <span className="hidden dark:inline"> Rendered in laboratory mode.</span>
            <span className="dark:hidden"> Typeset in monograph mode.</span>
          </p>
        </div>

        <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-x-12 gap-y-2 text-sm">
          {navItems.filter((item) => item.showInFooter).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-ink-secondary transition-colors hover:text-accent"
              {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div>
          <p className="meta-label mb-3">Elsewhere</p>
          <ul className="flex items-center gap-3">
            {profile.links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  aria-label={link.label}
                  title={link.placeholder ? `${link.label} (placeholder link — update data/profile.ts)` : link.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink-secondary transition-colors hover:border-accent hover:text-accent"
                  {...(link.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  <SocialIcon name={link.icon} className="h-4 w-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container-wide hidden py-12 dark:block sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[1fr_auto_auto] lg:gap-16">
          <div>
            <Link href="/" className="text-3xl font-medium tracking-tight text-ink">{profile.name}</Link>
            <p className="mt-2 text-sm text-ink-secondary">{profile.role}</p>
            <ul className="mt-4 flex flex-wrap items-center gap-5">
              {profile.links.filter((link) => !link.placeholder).map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="folio-link" {...(link.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    <SocialIcon name={link.icon} className="size-4" /> {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <nav aria-label="Footer navigation">
            <p className="meta-label mb-4">Index</p>
            <div className="grid grid-cols-2 gap-x-3 gap-y-2 sm:gap-x-10 font-mono text-[.6875rem] uppercase tracking-[.1em]">
              {navItems.filter((item) => item.showInFooter).map((item) => (
                <Link key={item.href} href={item.href} className="group text-ink-secondary transition-colors hover:text-accent" {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  <span aria-hidden="true" className="mr-2 text-[.5rem] text-ink-faint">{item.index}</span>{item.label}
                </Link>
              ))}
            </div>
          </nav>
          <a href="#main-content" className="folio-link self-start justify-self-start">
            Back to top <ArrowUp size={17} />
          </a>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-wide flex flex-col gap-2 py-5 font-mono text-[0.6875rem] text-ink-faint sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {profile.name}
          </p>
          <p className="dark:hidden">{settings.footerNoteLight}</p>
          <p className="hidden items-center gap-5 dark:flex">
            <span>{settings.footerNoteDark}</span>
            <Link href="/admin" className="hover:text-accent">Admin</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
