import type { Metadata } from "next";
import Link from "next/link";
import { MorningGlance } from "@/components/MorningGlance";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";

export const metadata: Metadata = {
  title: "Keep Five Files Moving While You Hire",
  description:
    "Keep five active or backlogged pre-suit files moving while you fill an open paralegal seat, without interrupting your existing team or onboarding workflow.",
  alternates: { canonical: "/hiring" },
};

export default function HiringPage() {
  return (
    <>
      <RouteTelemetry route="hiring" />
      <main id="main-content" tabIndex={-1}>
        <section className="hero-section subpage-hero">
          <div className="container">
            <div className="subpage-hero-top">
              <p className="hero-category">
                Open paralegal seat · Continuity without disruption
              </p>
              <h1>Keep five files moving while you hire.</h1>
              <p className="hero-subcopy">
                Recruiting and training the right pre-litigation paralegal takes
                time. Assign five active or backlogged matters (billed 30/30/40
                on delivery with no automatic renewal) so treatment continuity,
                itemized-bill audits, and demand preparation keep progressing
                during the vacancy.
              </p>
              <div className="hero-cta-row">
                <TrackedLink
                  href="/records-to-demand"
                  className="btn-primary"
                  ctaName="hiring_inspect_brief"
                  eventName="brief_inspection_clicked"
                >
                  Inspect a simulated demand package
                </TrackedLink>
                <div className="hero-cta-links">
                  <TrackedLink
                    href="/demo/catenamonday"
                    className="text-link"
                    ctaName="hiring_watch_monday"
                    eventName="demo_cta_clicked"
                  >
                    Watch 3-min walkthrough: Ninety seconds on Monday
                  </TrackedLink>
                  <span className="link-dot" aria-hidden="true">
                    ·
                  </span>
                  <Link href="/founding-firms" className="text-link">
                    See Founding 5-Matter Terms
                  </Link>
                </div>
              </div>
              <p className="hero-reassurance">
                No automatic renewal. Every client phone relationship stays
                inside your office.
              </p>
            </div>

            <div className="subpage-glance-wrap" aria-label="Interactive Owner Morning Glance">
              <MorningGlance />
            </div>
          </div>
        </section>

        <section className="band-paper-alt">
          <div className="container">
            <div className="subpage-band-head">
              <h2>How division of work protects your team during an open req</h2>
              <p>
                Your existing staff never inherits another portal to babysit,
                and your new hire steps into clean, verified files on Day 1.
              </p>
            </div>

            <div className="ownership-grid-3-light">
              <article className="ownership-card-light is-catena">
                <span className="ownership-card-eyebrow">Catena carries</span>
                <h3>During the vacancy</h3>
                <p>
                  Provider chasing, bare balance summary rejection,
                  CMS-1500/UB-04 itemized-bill reconciliation, zero-PHI
                  treatment check-ins, and drafting the Attorney-Ready Demand
                  Package on five overflow files.
                </p>
              </article>

              <article className="ownership-card-light is-firm">
                <span className="ownership-card-eyebrow">Your head paralegal keeps</span>
                <h3>Client relationships &amp; sign-off</h3>
                <p>
                  Full authority over client conversations, case management
                  system ownership, free-text client escalations, and final
                  sign-off without adding another portal to manage.
                </p>
              </article>

              <article className="ownership-card-light is-firm">
                <span className="ownership-card-eyebrow">Your new hire inherits</span>
                <h3>A current file on Day 1</h3>
                <p>
                  An organized, page-cited evidence record returned in your
                  firm&apos;s folder structure (or finished demand packages
                  ready for attorney review) rather than an untouched backlog.
                </p>
              </article>
            </div>

            <div className="subpage-light-cta-row">
              <TrackedLink
                href="/conversation?intent=five-matters"
                className="btn-primary"
                ctaName="hiring_five"
              >
                Discuss five candidate files
              </TrackedLink>
              <TrackedLink
                href="/conversation?intent=loi"
                className="text-link"
                ctaName="hiring_loi"
                eventName="loi_cta_clicked"
              >
                Request 1-Page Founding LOI
              </TrackedLink>
              <TrackedLink
                href="/records-to-demand#request-sample-pdf"
                className="text-link"
                ctaName="hiring_sample_pdf"
                eventName="sample_request_cta_clicked"
              >
                Request 10-page sample PDF
              </TrackedLink>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
