import type { MetadataRoute } from "next";
import { getPublicProfile, getSiteSettings } from "@/lib/content/public-site";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const [profile, settings] = await Promise.all([getPublicProfile(), getSiteSettings()]);
  const base = profile.siteUrl.replace(/\/$/, "");
  return {
    rules: {
      userAgent: "*",
      ...(settings.allowIndexing ? { allow: "/", disallow: "/admin/" } : { disallow: "/" }),
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
