import type { MetadataRoute } from "next";
import { getProjects, getPublicProfile, getWriting } from "@/lib/content/public-site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [profile, projects, writingPosts] = await Promise.all([getPublicProfile(), getProjects(), getWriting()]);
  const base = profile.siteUrl.replace(/\/$/, "");

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/about",
    "/research",
    "/projects",
    "/experience",
    "/publications",
    "/writing",
    "/contact",
  ].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.7,
  }));

  const projectRoutes: MetadataRoute.Sitemap = projects.map((project) => ({
    url: `${base}/projects/${project.slug}`,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const writingRoutes: MetadataRoute.Sitemap = writingPosts.map((post) => ({
    url: `${base}/writing/${post.slug}`,
    lastModified: new Date(`${post.date}T00:00:00Z`),
    changeFrequency: "yearly",
    priority: 0.5,
  }));

  return [...staticRoutes, ...projectRoutes, ...writingRoutes];
}
