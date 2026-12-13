import type { Metadata } from "next";

export const SITE_ORIGIN = "https://www.catenaos.com";

export const SOCIAL_CARD_IMAGE = {
  url: "/catena-social-v2.png",
  width: 1200,
  height: 630,
  alt: "Catena Pre-Litigation Operations for Plaintiff Personal Injury Firms",
} as const;

export interface PageMetadataInput {
  path: string;
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
}

export function buildPageMetadata({
  path,
  title,
  description,
  ogTitle,
  ogDescription,
}: PageMetadataInput): Metadata {
  const resolvedOgTitle = ogTitle ?? `${title} | Catena`;
  const resolvedOgDescription = ogDescription ?? description;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "Catena",
      locale: "en_US",
      url: path,
      title: resolvedOgTitle,
      description: resolvedOgDescription,
      images: [SOCIAL_CARD_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedOgTitle,
      description: resolvedOgDescription,
      images: [SOCIAL_CARD_IMAGE.url],
    },
  };
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildBreadcrumbJsonLd(items: readonly BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path === "/" ? SITE_ORIGIN : `${SITE_ORIGIN}${item.path}`,
    })),
  };
}
