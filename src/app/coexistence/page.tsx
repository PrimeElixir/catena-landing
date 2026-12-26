import type { Metadata } from "next";
import Link from "next/link";
import { ClientContactFlow } from "@/components/ClientContactFlow";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/coexistence",
  title: "Works With Your CMS and Paralegals",
  description:
    "Keep your case management system and your paralegals. Catena handles provider retrieval end-to-end by default (or alongside an existing vendor if you prefer) with zero client phone calls.",
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: "/" },
  { name: "CMS & Team Coexistence", path: "/coexistence" },
]);

const STACK_LAYERS = [
  {
    eyebrow: "Case Management System · No migration",
    title: "Your existing CMS stays in place",
    detail:
      "Works alongside Clio, Filevine, Litify, SmartAdvocate, CASEpeer, Neos, or shared folders through agreed intake handoffs, status updates, and portable folder returns. Direct connectors are scoped with founding firms before go-live.",
    tone: "firm" as const,
  },
  {
    eyebrow: "Retrieval · End-to-end by default",
    title: "Catena handles retrieval end-to-end",
    detail:
      "You do not need a separate retrieval vendor. If you are under contract with one or prefer to keep yours in place, optional Firm-Vendor Mode audits what returns, flags bare balance summaries or missing films, and routes follow-ups through them.",
    tone: "catena" as const,
  },
  {
    eyebrow: "Paralegals & Accounting · Clean boundaries",
    title: "Your head paralegal and billing stay clean",
    detail:
      "No extra portal babysitting and zero competing phone calls to clients. Provider copy fees pass through at cost on line-item invoices, and Catena charges flat service fees with no share of legal fees.",
    tone: "firm" as const,
  },
] as const;

export default function CoexistencePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <RouteTelemetry route="coexistence" />
      <main id="main-content" tabIndex={-1}>
        {/* Band 1: Stack Coexistence & Optional Firm-Vendor Mode */}
        <section
          className="hero-section subpage-hero"
          data-site-section="coexistence-stack"
        >
          <div className="container subpage-hero-grid">
            <div className="hero-left">
              <p className="hero-category">
                Coexistence · Alongside your existing stack
              </p>
              <h1>Keep your CMS. Keep your paralegals.</h1>
              <p className="hero-subcopy">
                Catena operates alongside the case system and team you already
                have with zero migration. Catena handles provider retrieval
                end-to-end by default, and can also run in optional Firm-Vendor
                Mode if you want to keep an existing retrieval vendor in place.
              </p>
              <div className="hero-cta-group">
                <TrackedLink
                  href="/conversation?intent=walkthrough"
                  className="btn-primary"
                  ctaName="coex_walkthrough"
                  eventName="walkthrough_cta_clicked"
                >
                  Book a matter walkthrough
                </TrackedLink>
                <div className="subpage-inline-links">
                  <TrackedLink
                    href="/records-to-demand"
                    className="text-link"
                    ctaName="coex_inspect_brief"
                    eventName="brief_inspection_clicked"
                  >
                    Inspect a simulated demand package
                  </TrackedLink>
                  <span className="link-dot" aria-hidden="true">
                    ·
                  </span>
                  <Link href="/security" className="text-link">
                    Security &amp; BAA Brief
                  </Link>
                </div>
                <p className="hero-reassurance">
                  15 minutes. Built for managing partners, head paralegals, and
                  ops advisors.
                </p>
              </div>
            </div>

            <div
              className="stack-map-card"
              aria-label="How Catena fits alongside your existing stack"
            >
              <div className="stack-map-head">
                <h2>How Catena fits alongside your stack</h2>
                <span>Nothing ripped out before File 1</span>
              </div>
              <div className="stack-map-list">
                {STACK_LAYERS.map((layer) => (
                  <div
                    key={layer.title}
                    className={`stack-map-row is-${layer.tone}`}
                  >
                    <span className="stack-map-eyebrow">{layer.eyebrow}</span>
                    <h3>{layer.title}</h3>
                    <p>{layer.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Band 2: Dedicated Client Relationship & Check-In Walkthrough */}
        <section
          className="band-paper-alt"
          data-site-section="coexistence-client-checkins"
        >
          <div className="container">
            <div className="subpage-band-head">
              <p className="hero-category">
                Client relationships · 0 calls placed by Catena
              </p>
              <h2>Your paralegals keep every client relationship.</h2>
              <p>
                No one from Catena ever calls your clients. Catena sends written
                SMS/email check-ins under your firm&apos;s name (with no medical
                or provider details in the message) linking to a secure web form
                to confirm recent visits. Check-ins pause immediately when a
                client asks a question, and your staff get a call brief. If a
                client goes quiet, reminders continue until the limits in your
                Firm Policy Card, which set the number of missed check-ins and
                the days of silence. Then your staff get a call brief.
              </p>
            </div>

            <div className="subpage-well coex-phone-well">
              <ClientContactFlow />
            </div>

            <div className="subpage-light-cta-row">
              <TrackedLink
                href="/conversation?intent=walkthrough"
                className="btn-primary"
                ctaName="coex_bottom_walkthrough"
                eventName="walkthrough_cta_clicked"
              >
                Book a 15-minute walkthrough
              </TrackedLink>
              <Link href="/security" className="text-link">
                Read Data Handling &amp; Governance Brief
              </Link>
              <Link href="/founding-firms" className="text-link">
                See Founding 5-Matter Offer
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
