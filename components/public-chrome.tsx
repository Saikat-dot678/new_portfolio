"use client";
import { usePathname } from "next/navigation";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import type { PublicProfile } from "@/lib/content/public-site";
import type { NavigationDoc, SettingsData } from "@/lib/content/schemas";
import { SpaceShell } from "./dark-experience/space-shell";
import { NavigationProvider } from "./navigation-context";
import { buildNavigation } from "@/lib/navigation";

export function PublicChrome({ children, profile, navigation, settings }: { children: React.ReactNode; profile: PublicProfile; navigation: NavigationDoc[]; settings: SettingsData }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return children;
  return (
    <NavigationProvider items={buildNavigation(navigation)}>
      <a href="#main-content" className="skip-link">Skip to content</a>
      <SpaceShell />
      <div className="relative z-10 flex min-h-screen flex-col">
        <SiteHeader profileName={profile.name} navigation={navigation} />
        <main key={pathname} id="main-content" className="route-frame flex-1">{children}</main>
        <SiteFooter profile={profile} navigation={navigation} settings={settings} />
      </div>
    </NavigationProvider>
  );
}
