import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/records-to-demand",
    "/founding-firms",
    "/hiring",
    "/coexistence",
    "/security",
    "/demo/catenamonday",
    "/conversation",
    "/privacy",
  ].map((path) => ({ url: `https://www.catenaos.com${path}` }));
}
