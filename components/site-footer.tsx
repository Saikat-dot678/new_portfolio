import Link from "next/link";
import { SocialIcon } from "./icons";
import type { PublicProfile } from "@/lib/content/public-site";
import type { NavigationDoc, SettingsData } from "@/lib/content/schemas";
import { buildNavigation } from "@/lib/navigation";

export function SiteFooter({ profile, navigation, settings }: { profile: PublicProfile; navigation: NavigationDoc[]; settings: SettingsData }) {
  // Same centralized index source as the header — they cannot disagree.
  const navItems = buildNavigation(navigation);
  return (
    <footer data-zone="contact" className="mt-24 border-t border-line dark:mt-0 dark:bg-[#04070d]/70">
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
            <p className="font-mono text-[.625rem] uppercase tracking-[.16em] text-accent">Get in touch</p>
            <p className="mt-5 max-w-2xl font-display text-3xl font-semibold leading-none tracking-[-.055em] text-ink sm:text-5xl">{profile.name}</p>
            <a href={`mailto:${profile.email}`} className="mt-6 inline-block text-sm text-ink-secondary transition-colors hover:text-accent">{profile.email}</a>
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
          <div>
            <p className="meta-label mb-4">Elsewhere</p>
            <ul className="flex flex-wrap items-center gap-2">
              {profile.links.filter((link) => !link.placeholder).map((link) => (
                <li key={link.label}>
                  <a href={link.href} aria-label={link.label} title={link.label} className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink-secondary transition-colors hover:border-accent/50 hover:bg-accent-soft hover:text-accent" {...(link.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    <SocialIcon name={link.icon} className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-wide flex flex-col gap-2 py-5 font-mono text-[0.6875rem] text-ink-faint sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {profile.name}
          </p>
          <p className="dark:hidden">{settings.footerNoteLight}</p>
          <p className="hidden dark:block" aria-hidden="true">{settings.footerNoteDark}</p>
        </div>
      </div>
    </footer>
  );
}
