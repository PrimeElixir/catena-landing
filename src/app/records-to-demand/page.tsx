import type { Metadata } from "next";
import Link from "next/link";
import { DemandBinder, InspectInterimDraftLink } from "@/components/DemandBinder";
import { ScopeBoundariesView } from "@/components/proof/ScopeBoundariesView";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";
import { SampleRequestForm } from "@/components/SampleRequestForm";
import { ScenarioBrowser } from "@/components/ScenarioBrowser";
import { COMMERCIAL } from "@/data/commercial";
import {
  MATTER_2048_AUGUST_28_BRIDGE,
  MATTER_2048_TOTALS,
} from "@/data/sample-matters";
import { CONTACT_EMAIL } from "@/lib/booking";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/records-to-demand",
  title: "Records-to-Demand | Printable Operating Brief",
  description:
    "Inspect Sample Matter #2048 (August 10 interim draft) with page-cited chronology, itemized billing audit, exhibits, and companion simulated scenarios, or request the ten-page August 28 simulated PDF.",
  ogTitle: "Records-to-Demand | Printable Operating Brief | Catena",
  ogDescription:
    "Inspect Matter #2048 (August 10 interim draft) and companion simulated scenarios, or request the ten-page August 28 simulated demand package.",
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: "/" },
  { name: "Records-to-Demand", path: "/records-to-demand" },
]);

export default function RecordsToDemandPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <RouteTelemetry route="records-to-demand" />
      <main id="main-content" tabIndex={-1}>
        <section className="hero-section subpage-hero">
          <div className="container">
            <div
              className="subpage-hero-top no-print"
              data-site-section="rtd-hero"
            >
              <p className="hero-category">
                Printable operating brief · Simulated Matter #2048
              </p>
              <h1>From active treatment to a complete draft demand.</h1>
              <p className="hero-subcopy">
                Trace any claim in Simulated Matter #2048 back to its provider
                record, itemized bill, and audit status. Your firm sets
                valuation, edits, and release.
              </p>
              <div className="hero-cta-row">
                <InspectInterimDraftLink />
                <div className="hero-cta-links">
                  <TrackedLink
                    href="/conversation?intent=walkthrough"
                    className="text-link"
                    ctaName="brief_walkthrough"
                    eventName="walkthrough_cta_clicked"
                  >
                    Book a matter walkthrough
                  </TrackedLink>
                  <span className="link-dot" aria-hidden="true">
                    ·
                  </span>
                  <a href="#request-sample-pdf" className="text-link">
                    Request 10-page August 28 PDF
                  </a>
                </div>
              </div>
            </div>

            <div className="subpage-binder-wrap" data-site-section="rtd-binder">
              <DemandBinder
                id="rtd-demand-binder"
                theme="light"
                showBoundaryStrip={false}
                showPrintAction
              />
            </div>
          </div>
        </section>

        {/* August 28 Closing Update Bridge & Ten-Page Simulated PDF Request */}
        <section
          id="request-sample-pdf"
          className="band-paper-alt"
          data-site-section="rtd-sample-request"
        >
          <div className="container subpage-hero-grid">
            <div>
              <p className="hero-category">
                Simulated Matter #2048 · Post-interim closing update
              </p>
              <h2>{MATTER_2048_AUGUST_28_BRIDGE.headline}</h2>
              <p className="rtd-bridge-lead">
                {MATTER_2048_AUGUST_28_BRIDGE.bridgeCopy}
              </p>

              <div
                className="rtd-bridge-strip"
                aria-label="August 10 to August 28 specials reconciliation"
              >
                <div className="rtd-bridge-cell">
                  <span>Aug 10 interim</span>
                  <strong>{MATTER_2048_TOTALS.verified}</strong>
                  <small>Ex. E pending · $220 held</small>
                </div>
                <div className="rtd-bridge-cell is-accent">
                  <span>Aug 27 ED verified</span>
                  <strong>{MATTER_2048_AUGUST_28_BRIDGE.edFinal}</strong>
                  <small>Ex. E-B1 UB-04 cleared</small>
                </div>
                <div className="rtd-bridge-cell is-verified">
                  <span>Aug 28 revised PDF</span>
                  <strong>{MATTER_2048_AUGUST_28_BRIDGE.verifiedFinal}</strong>
                  <small>#BV-07 closed Aug 20</small>
                </div>
              </div>

              <p className="rtd-bridge-detail">
                {MATTER_2048_AUGUST_28_BRIDGE.finalMathSummary}
              </p>
              <p className="rtd-bridge-detail">
                {MATTER_2048_AUGUST_28_BRIDGE.retrievalMilestone}
              </p>
              <p className="rtd-bridge-detail">
                {MATTER_2048_AUGUST_28_BRIDGE.packetDisclosure}
              </p>
            </div>

            <div className="subpage-terms-card no-print">
              <SampleRequestForm source="brief" />
            </div>

            <div className="print-only print-request-note">
              <strong>
                Request the ten-page August 28 simulated demand package (PDF)
              </strong>
              <p>
                Visit
                https://www.catenaos.com/records-to-demand#request-sample-pdf or
                email Brian McLeod ({COMMERCIAL.contractingParty}) at{" "}
                {CONTACT_EMAIL}. No meeting required.
              </p>
            </div>
          </div>
        </section>

        {/* Dark Band: Interactive Scenarios (screen-only web widget) */}
        <section
          className="band-obsidian no-print"
          data-site-section="rtd-supporting-examples"
        >
          <div className="container">
            <div className="subpage-band-head is-dark">
              <h2>How Catena makes sure you can rely on what you just read</h2>
              <p>
                A draft is only as reliable as the records behind it. Trace the
                messy starting folder, what Catena caught, and the verified
                result across three simulated matters.
              </p>
            </div>
            <div className="subpage-well">
              <ScenarioBrowser />
            </div>
          </div>
        </section>

        {/* Governance & Authority Split (single-source ScopeBoundariesView) */}
        <section
          className="band-paper ownership-matrix-section"
          data-site-section="rtd-operating-scope"
        >
          <div className="container">
            <div className="subpage-band-head">
              <h2>Operating scope: Catena carries vs. your firm</h2>
              <p>
                Clear operational separation across every stage from provider
                retrieval through attorney valuation and settlement.
              </p>
            </div>

            <ScopeBoundariesView variant="section" />

            <div className="rtd-guide-bridge no-print">
              <div className="rtd-guide-bridge-copy">
                <p className="rtd-guide-bridge-kicker">
                  Pre-Litigation Guide · Five-File Audit
                </p>
                <p>
                  <strong>
                    Auditing your own records-to-demand handoff?
                  </strong>{" "}
                  Use the five-file scorecard, two-week tracking log, and staff
                  checklist modeled on Simulated Matter #2048.
                </p>
              </div>
              <div className="rtd-guide-bridge-links">
                <Link
                  href="/guides/personal-injury-demand-letter-checklist"
                  className="text-link"
                >
                  Read Demand Letter Readiness guide &rarr;
                </Link>
                <Link href="/guides" className="text-link">
                  All Pre-Litigation Guides
                </Link>
              </div>
            </div>

            <div className="subpage-light-cta-row no-print">
              <Link href="/founding-firms" className="btn-primary">
                See Founding 5-Matter Terms
              </Link>
              <TrackedLink
                href="/conversation?intent=loi"
                className="text-link"
                ctaName="brief_loi"
                eventName="loi_cta_clicked"
              >
                Request 1-Page Founding LOI
              </TrackedLink>
              <a href="#request-sample-pdf" className="text-link">
                Request 10-page simulated PDF
              </a>
            </div>

            <div className="subpage-inline-links no-print">
              <Link
                href="/managed-pre-litigation-services"
                className="text-link"
              >
                Compare managed pre-litigation services
              </Link>
              <span className="link-dot" aria-hidden="true">
                ·
              </span>
              <Link
                href="/personal-injury-demand-preparation"
                className="text-link"
              >
                Explore demand preparation services
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
