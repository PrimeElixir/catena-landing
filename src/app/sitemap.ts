import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/records-to-demand",
    "/managed-pre-litigation-services",
    "/personal-injury-demand-preparation",
    "/founding-firms",
    "/hiring",
    "/coexistence",
    "/security",
    "/conversation",
    "/privacy",
  ].map((path) => ({ url: `https://www.catenaos.com${path}` }));
}
