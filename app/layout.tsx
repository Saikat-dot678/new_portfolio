import type { Metadata, Viewport } from "next";
import { Inter, Source_Serif_4, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { PublicChrome } from "@/components/public-chrome";
import { getPublicNavigation, getPublicProfile, getSiteSettings } from "@/lib/content/public-site";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const [profile, settings] = await Promise.all([getPublicProfile(), getSiteSettings()]);
  return {
    metadataBase: new URL(settings.siteUrl),
    title: {
      default: `${profile.name} — Quantum Computing & Cryptography`,
      template: `%s — ${profile.name}`,
    },
    description: profile.headline,
    keywords: profile.keywords,
    authors: [{ name: profile.name, url: profile.siteUrl }],
    creator: profile.name,
    openGraph: {
      type: "website", locale: "en_US", url: profile.siteUrl, siteName: profile.name,
      title: `${profile.name} — Quantum Computing & Cryptography`, description: profile.headline,
    },
    twitter: { card: "summary_large_image", title: `${profile.name} — Quantum Computing & Cryptography`, description: profile.headline },
    robots: { index: settings.allowIndexing, follow: settings.allowIndexing },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f6" },
    { media: "(prefers-color-scheme: dark)", color: "#03060b" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [profile, navigation, settings] = await Promise.all([getPublicProfile(), getPublicNavigation(), getSiteSettings()]);
  const personJsonLd = {
    "@context": "https://schema.org", "@type": "Person", name: profile.name, email: `mailto:${profile.email}`,
    url: profile.siteUrl, jobTitle: profile.role, affiliation: { "@type": "CollegeOrUniversity", name: profile.institution },
    knowsAbout: profile.keywords,
    sameAs: profile.links.filter((link) => link.href.startsWith("http") && !link.placeholder).map((link) => link.href),
  };
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className={`${inter.variable} ${sourceSerif.variable} ${jetbrainsMono.variable} flex min-h-dvh flex-col`}>
        {/* Arms scroll-reveal animations; without JS, content stays visible. */}
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.classList.add("js");` }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <ThemeProvider>
          <PublicChrome profile={profile} navigation={navigation} settings={settings}>{children}</PublicChrome>
        </ThemeProvider>
      </body>
    </html>
  );
}
