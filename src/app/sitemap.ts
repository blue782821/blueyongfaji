import type { MetadataRoute } from "next";
import { cases, guides, howtos, newsDays, tools } from "@/lib/content";
import { CATEGORIES, absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticPaths = ["/", "/start", "/new", "/category", "/tools", "/how-to", "/newsletter", "/about", "/privacy", "/sponsor", "/search"];
  return [
    ...staticPaths.map((path) => ({ url: absoluteUrl(path), lastModified: now })),
    { url: absoluteUrl("/news"), lastModified: newsDays[0]?.date ?? now },
    ...CATEGORIES.map((category) => ({ url: absoluteUrl(`/category/${category.slug}`), lastModified: now })),
    ...cases.map((item) => ({ url: absoluteUrl(`/cases/${item.id}`), lastModified: item.publishedDate })),
    ...tools.map((tool) => ({ url: absoluteUrl(`/tools/${tool.slug}`), lastModified: now })),
    ...howtos.map((item) => ({ url: absoluteUrl(`/how-to/${item.slug}`), lastModified: now })),
    ...guides.map((item) => ({ url: absoluteUrl(`/guides/${item.slug}`), lastModified: item.publishedDate })),
  ];
}
