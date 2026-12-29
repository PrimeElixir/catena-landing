import type { MetadataRoute } from "next";

const SITE_ORIGIN = "https://www.catenaos.com";
const LAST_MODIFIED = new Date("2026-12-17T00:00:00.000Z");
const GUIDES_PUBLISHED = new Date("2026-12-26T00:00:00.000Z");

const SITEMAP_ROUTES: ReadonlyArray<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
  lastModified?: Date;
}> = [
  { path: "", changeFrequency: "weekly", priority: 1.0 },
  { path: "/records-to-demand", changeFrequency: "monthly", priority: 0.9 },
  {
    path: "/managed-pre-litigation-services",
    changeFrequency: "monthly",
    priority: 0.85,
  },
  {
    path: "/personal-injury-demand-preparation",
    changeFrequency: "monthly",
    priority: 0.85,
  },
  {
    path: "/guides",
    changeFrequency: "weekly",
    priority: 0.9,
    lastModified: GUIDES_PUBLISHED,
  },
  {
    path: "/guides/personal-injury-demand-letter-checklist",
    changeFrequency: "monthly",
    priority: 0.9,
    lastModified: GUIDES_PUBLISHED,
  },
  { path: "/founding-firms", changeFrequency: "weekly", priority: 0.9 },
  { path: "/hiring", changeFrequency: "monthly", priority: 0.9 },
  { path: "/coexistence", changeFrequency: "monthly", priority: 0.8 },
  { path: "/security", changeFrequency: "monthly", priority: 0.8 },
  { path: "/demo/shell-make-time", changeFrequency: "monthly", priority: 0.8 },
  { path: "/demo/catenamonday", changeFrequency: "monthly", priority: 0.7 },
  { path: "/conversation", changeFrequency: "monthly", priority: 0.8 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return SITEMAP_ROUTES.map(
    ({ path, changeFrequency, priority, lastModified }) => ({
      url: `${SITE_ORIGIN}${path}`,
      lastModified: lastModified ?? LAST_MODIFIED,
      changeFrequency,
      priority,
    }),
  );
}
