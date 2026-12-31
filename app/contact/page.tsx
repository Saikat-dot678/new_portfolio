import { Mail, FlaskConical, Briefcase } from "lucide-react";
import { getPageContent, getPageMetadata, getPublicProfile, getSiteSettings } from "@/lib/content/public-site";
import { PageHeader } from "@/components/page-header";
import { ContactForm } from "@/components/contact-form";
import { SocialIcon } from "@/components/icons";
import { Reveal } from "@/components/reveal";
import { PlaceholderNote } from "@/components/placeholder-note";

export const generateMetadata = () => getPageMetadata("contact");

export default async function ContactPage() {
  const [profile, settings, page] = await Promise.all([getPublicProfile(), getSiteSettings(), getPageContent("contact")]);
  return (
    <>
      <PageHeader
        eyebrow={page?.eyebrow || "Contact"}
        zone="contact"
        title={page?.title || "Get in touch"}
        description={page?.description || settings.contactIntro}
      />

      <div className="container-page py-14 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
          <div>
            {/* Invitations */}
            <div className="grid gap-5 sm:grid-cols-2">
              <Reveal className="h-full">
                <div className="panel h-full p-6">
                  <FlaskConical className="h-5 w-5 text-accent" aria-hidden="true" />
                  <h2 className="mt-3 font-display text-base font-semibold text-ink">Research collaboration</h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {settings.collaborationMessage}
                  </p>
                </div>
              </Reveal>
              <Reveal delay={80} className="h-full">
                <div className="panel h-full p-6">
                  <Briefcase className="h-5 w-5 text-accent" aria-hidden="true" />
                  <h2 className="mt-3 font-display text-base font-semibold text-ink">Internships & research roles</h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {settings.internshipMessage}
                  </p>
                </div>
              </Reveal>
            </div>

            {/* Form */}
            <Reveal delay={120}>
              <div className="panel mt-8 p-6 sm:p-8">
                <h2 className="mb-6 flex items-center gap-2 font-display text-lg font-semibold text-ink">
                  <Mail className="h-4.5 w-4.5 text-accent" aria-hidden="true" />
                  Write a message
                </h2>
                <ContactForm email={profile.email} />
              </div>
            </Reveal>
          </div>

          {/* Direct channels */}
          <Reveal delay={150}>
            <aside className="panel h-fit p-6 lg:sticky lg:top-24" aria-label="Direct contact channels">
              <h2 className="meta-label mb-4">Direct channels</h2>
              <ul className="space-y-3">
                {profile.links.map((link) => (
                  <li key={link.label} className={link.placeholder ? "dark:hidden" : undefined}>
                    <a
                      href={link.href}
                      className="group flex items-center gap-3 rounded-[var(--radius-control)] border border-line px-3.5 py-3 text-sm transition-colors hover:border-accent"
                      {...(link.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      <SocialIcon name={link.icon} className="h-4 w-4 text-ink-faint group-hover:text-accent" />
                      <span className="flex-1 font-medium text-ink group-hover:text-accent">{link.label}</span>
                    </a>
                    {link.placeholder && (
                      <div className="mt-1.5 pl-1">
                        <PlaceholderNote file="data/profile.ts" />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
              <div className="mt-6 border-t border-line pt-5">
                <p className="text-xs leading-relaxed text-ink-faint">
                  Based in {profile.location}. {settings.responseNote}
                </p>
              </div>
            </aside>
          </Reveal>
        </div>
      </div>
    </>
  );
}
