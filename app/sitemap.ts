import type { MetadataRoute } from "next";
import { CATEGORIES, CATEGORY_ORDER, SITE, TOOLS, toolUrl } from "./data/tools";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const u = (p: string) => `${SITE.url}${p}`;

  return [
    { url: u("/"), lastModified, changeFrequency: "weekly", priority: 1 },
    { url: u("/tools/"), lastModified, changeFrequency: "weekly", priority: 0.9 },
    ...CATEGORY_ORDER.map((k) => ({
      url: u(CATEGORIES[k].path),
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...TOOLS.map((t) => ({
      url: toolUrl(t),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: t.popular ? 0.8 : 0.7,
    })),
    { url: u("/about/"), lastModified, changeFrequency: "yearly", priority: 0.4 },
    { url: u("/contact/"), lastModified, changeFrequency: "yearly", priority: 0.4 },
    { url: u("/privacy-policy/"), lastModified, changeFrequency: "yearly", priority: 0.2 },
    { url: u("/terms/"), lastModified, changeFrequency: "yearly", priority: 0.2 },
  ];
}
