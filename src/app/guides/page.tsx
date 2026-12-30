import type { Metadata } from "next";
import Link from "next/link";
import { GuideIndexTelemetry, GuideSampleLink } from "@/components/GuideTelemetry";
import { TrackedLink } from "@/components/RouteTelemetry";
import {
  PRE_LITIGATION_GUIDES,
  type GuideIndexEntry,
} from "@/data/guide-demand-readiness";
import { GUIDE_2_META } from "@/data/guide-file-handoff";

const ALL_PRE_LITIGATION_GUIDES: readonly GuideIndexEntry[] = [
  ...PRE_LITIGATION_GUIDES,
  GUIDE_2_META,
];
import { buildBreadcrumbJsonLd, buildPageMetadata, SITE_ORIGIN } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/guides",
  title: "Pre-Litigation Guides",
  description:
    "Practical guides for personal injury teams managing cases from intake through negotiation.",
  ogTitle: "Pre-Litigation Guides | Catena",
  ogDescription:
    "Practical guides for personal injury teams managing cases from intake through negotiation.",
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: "/" },
  { name: "Pre-Litigation Guides", path: "/guides" },
]);

const collectionJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Pre-Litigation Guides",
  description:
    "Practical guides for personal injury teams managing cases from intake through negotiation.",
  url: `${SITE_ORIGIN}/guides`,
  publisher: {
    "@type": "Organization",
    name: "Catena",
    legalName: "Prime Elixir LLC d/b/a Catena",
    url: SITE_ORIGIN,
  },
  mainEntity: {
    "@type": "ItemList",
    itemListElement: ALL_PRE_LITIGATION_GUIDES.map((guide, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: guide.title,
      url: `${SITE_ORIGIN}${guide.href}`,
    })),
  },
};

export default function GuidesIndexPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <GuideIndexTelemetry />
      <main id="main-content" tabIndex={-1}>
        <section className="guides-index-hero">
          <div className="container">
            <div className="guides-index-head">
              <p className="hero-category">Catena · Pre-Litigation Guides</p>
              <h1>Pre-Litigation Guides</h1>
              <p className="guides-index-lead">
                Practical guides for personal injury teams managing cases from
                intake through negotiation.
              </p>
              <p className="guides-index-scope">
                Written for pre-litigation managers, paralegals, and supervising
                attorneys. Every guide pairs a concrete workflow tool with a
                worked example—available to read, copy, and print with no
                sign-up gate.
              </p>
            </div>

            <div className="guides-featured-wrap">
              {ALL_PRE_LITIGATION_GUIDES.map((guide) => (
                <article key={guide.slug} className="guide-index-card">
                  <span className="guide-index-meta">{guide.stageLabel}</span>
                  <h2>
                    <Link href={guide.href}>{guide.title}</Link>
                  </h2>
                  <p className="guide-index-subtitle">{guide.subtitle}</p>
                  <p className="guide-index-desc">{guide.description}</p>

                  <ul className="guide-index-highlights">
                    {guide.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>

                  <div className="guide-index-actions">
                    <Link href={guide.href} className="btn-primary">
                      Read the guide
                    </Link>
                    {guide.quickLinks.map((quickLink) => (
                      <Link
                        key={quickLink.hash}
                        href={`${guide.href}${quickLink.hash}`}
                        className="text-link"
                      >
                        {quickLink.label}
                      </Link>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="band-paper-alt">
          <div className="container">
            <div className="guides-standards-grid">
              <div className="guides-standard-card">
                <h2>Operational tools, not legal advice</h2>
                <p>
                  Guides cover pre-litigation file tracking, billing
                  verification, and staff handoffs across the full case
                  lifecycle before litigation. Legal judgment, valuation, client
                  communication, and release decisions always stay with counsel.
                </p>
              </div>
              <div className="guides-standard-card">
                <h2>Inspect the simulated example alongside the guide</h2>
                <p>
                  Want to trace an interim demand package directly to signed
                  records and itemized bills?{" "}
                  <GuideSampleLink
                    href="/records-to-demand"
                    placement="index_standards_card"
                  >
                    Open Simulated Matter #2048
                  </GuideSampleLink>{" "}
                  or{" "}
                  <TrackedLink
                    href="/conversation?intent=walkthrough"
                    ctaName="guides_index_walkthrough"
                    eventName="walkthrough_cta_clicked"
                  >
                    book a walkthrough
                  </TrackedLink>{" "}
                  without sharing client or matter details.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
