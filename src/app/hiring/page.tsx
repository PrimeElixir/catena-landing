import type { Metadata } from "next";
import { MorningGlance } from "@/components/MorningGlance";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";

export const metadata: Metadata = {
  title: "Keep Five Stalled Files Moving While You Hire",
  description:
    "Keep five stalled pre-suit files moving while you fill an open paralegal seat, without interrupting your existing team or onboarding workflow.",
  alternates: { canonical: "/hiring" },
};

export default function HiringPage() {
  return (
    <>
      <RouteTelemetry route="hiring" />
      <main id="main-content" tabIndex={-1}>
        <section className="hero-section hero-has-horizon">
          <div className="container">
            <div className="hero-editorial-split">
              <h1>
                Keep five stalled files moving while you fill the open seat.
              </h1>
              <div className="hero-editorial-right">
                <p className="hero-subcopy">
                  Recruiting and training the right pre-litigation paralegal
                  takes time. Assign five backlogged files at $1,000 fixed per
                  matter (billed 30/30/40 on delivery) so treatment continuity,
                  billing audits, and demand preparation keep progressing during
                  the vacancy.
                </p>
                <div className="hero-editorial-actions">
                  <TrackedLink
                    href="/records-to-demand"
                    className="btn-primary"
                    ctaName="hiring_inspect_brief"
                    eventName="brief_inspection_clicked"
                  >
                    Inspect a simulated demand package
                  </TrackedLink>
                  <TrackedLink
                    href="/demo/catenamonday"
                    className="text-link-quiet"
                    ctaName="hiring_watch_monday"
                    eventName="demo_cta_clicked"
                  >
                    Watch 3-min walkthrough: Ninety seconds on Monday
                  </TrackedLink>
                </div>
                <span className="cta-friction-note">
                  No automatic renewal. Every client phone relationship stays
                  inside your office.
                </span>
              </div>
            </div>

            <div aria-label="Interactive Owner Morning Glance">
              <MorningGlance />
            </div>
          </div>
        </section>

        <section className="band-paper-alt">
          <div className="container">
            <h2>
              How division of work protects your team during an open req
            </h2>
            <div className="three-col-ledger">
              <div className="three-col-cell">
                <h3>What Catena carries during the vacancy</h3>
                <p>
                  Provider chasing, bare balance summary rejection,
                  CMS-1500/UB-04 itemized bill reconciliation, encrypted
                  treatment check-ins, and drafting the Attorney-Ready Demand
                  Package on five overflow files.
                </p>
              </div>
              <div className="three-col-cell">
                <h3>What your current head paralegal keeps</h3>
                <p>
                  Full authority over client conversations, case management
                  system ownership, free-text client escalations, and final
                  sign-off without adding another portal to manage.
                </p>
              </div>
              <div className="three-col-cell">
                <h3>What your new hire inherits on Day 1</h3>
                <p>
                  An organized, page-cited evidence record inside your existing
                  tools (or finished demand packages ready for attorney review)
                  rather than an untouched backlog.
                </p>
              </div>
            </div>

            <div
              style={{
                marginTop: "2rem",
                display: "flex",
                flexWrap: "wrap",
                gap: "1.25rem",
                alignItems: "center",
              }}
            >
              <TrackedLink
                href="/conversation?intent=five-matters"
                className="btn-primary"
                ctaName="hiring_five"
              >
                Discuss five candidate files
              </TrackedLink>
              <TrackedLink
                href="/conversation?intent=loi"
                className="text-link-quiet"
                ctaName="hiring_loi"
                eventName="loi_cta_clicked"
              >
                Request 1-Page Founding LOI
              </TrackedLink>
              <TrackedLink
                href="/conversation?intent=sample"
                className="text-link-quiet"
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
