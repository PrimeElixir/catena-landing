import Link from "next/link";
import { CaseLifecycle } from "@/components/CaseLifecycle";
import { ClientContactFlow } from "@/components/ClientContactFlow";
import { DemandBinder } from "@/components/DemandBinder";
import { MorningGlance } from "@/components/MorningGlance";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";

export default function HomePage() {
  return (
    <>
      <RouteTelemetry route="home" />
      <main id="main-content" tabIndex={-1}>
        {/* Hero + Interactive Owner's Morning Glance */}
        <section className="hero-section hero-has-horizon">
          <div className="container">
            <div className="hero-editorial-split">
              <h1>Catena runs the pre-lit work. You choose the matters.</h1>
              <div className="hero-editorial-right">
                <p className="hero-subcopy">
                  AI-native operations carrying records, billing audits, and
                  demand prep alongside your existing tools. No one from Catena
                  ever calls your clients.
                </p>
                <div className="hero-editorial-actions">
                  <TrackedLink
                    href="/conversation?intent=walkthrough"
                    className="btn-primary"
                    ctaName="hero_walkthrough"
                    eventName="walkthrough_cta_clicked"
                  >
                    Book a matter walkthrough
                  </TrackedLink>
                  <TrackedLink
                    href="/demo/catenamonday"
                    className="text-link-quiet"
                    ctaName="hero_watch_monday"
                    eventName="demo_cta_clicked"
                  >
                    Watch 3-min walkthrough: Ninety seconds on Monday
                  </TrackedLink>
                </div>
                <span className="cta-friction-note">
                  15 minutes. Simulated Morning Glance and one completed sample
                  demand package.
                </span>
              </div>
            </div>

            <div aria-label="Interactive Owner Morning Glance">
              <MorningGlance />
            </div>
          </div>
        </section>

        {/* Architectural Contrast & Client Boundary */}
        <section className="band-paper-alt">
          <div className="container split-grid">
            <div>
              <h2>
                Neither another tool to prompt nor outside staff on your phones
              </h2>
              <p style={{ marginTop: "1.25rem" }}>
                Drafting tools still leave your paralegals chasing providers
                through incomplete folders. Outsourced staffing agencies put
                third-party workers on your client phone lines.
              </p>
              <p style={{ marginTop: "1rem" }}>
                Catena operates between those two compromises. Firm-configured
                factual SMS or email check-ins link to encrypted structured
                forms with zero PHI in the text thread. Free-text replies route
                straight to firm staff; at the agreed missed-response threshold,
                Catena prepares a call brief and your firm makes the call.
              </p>
              <div
                style={{
                  marginTop: "1.75rem",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "1.25rem",
                  alignItems: "center",
                }}
              >
                <Link href="/coexistence" className="text-link-quiet">
                  Read how Catena works alongside your stack
                </Link>
                <TrackedLink
                  href="/records-to-demand"
                  className="text-link-quiet"
                  ctaName="mid_inspect_brief"
                  eventName="brief_inspection_clicked"
                >
                  Inspect a simulated demand package
                </TrackedLink>
              </div>
            </div>
            <ClientContactFlow />
          </div>
        </section>

        {/* Compact 5-Stage Case Transition Lifecycle */}
        <section id="ownership" className="band-paper">
          <div className="container">
            <h2>How a matter moves from intake to attorney-ready demand</h2>
            <p className="muted" style={{ marginTop: "1rem" }}>
              Select each stage on the right to see how Catena carries
              operational transitions behind the scenes on Sample Matter #2048
              while legal advocacy stays with your office.
            </p>
            <CaseLifecycle defaultIndex={2} />
            <div style={{ marginTop: "2rem" }}>
              <Link href="/security" className="text-link-quiet">
                Review HIPAA, BAA, tenant isolation, and ABA Op. 512 governance
              </Link>
            </div>
          </div>
        </section>

        {/* Dark Anchor Band 1: Attorney-Ready Demand Package Binder */}
        <section className="band-obsidian">
          <div className="container">
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                gap: "1.5rem",
                alignItems: "flex-end",
              }}
            >
              <div>
                <h2>An Attorney-Ready Demand Package behind every matter</h2>
                <p className="muted" style={{ marginTop: "1rem" }}>
                  Included in the core pre-lit lane: continuous
                  treatment-continuity alerts, readiness verification, and a
                  complete draft demand in your firm&apos;s format (with
                  page-cited chronology, reconciled specials, exhibits index,
                  and explicit gaps list), or a clean reconciled package for
                  firms using their own drafting tool.
                </p>
              </div>
              <TrackedLink
                href="/records-to-demand"
                className="text-link-quiet"
                ctaName="binder_open_brief"
                eventName="brief_inspection_clicked"
              >
                Open printable brief (featured draft + companion scenarios)
              </TrackedLink>
            </div>
            <DemandBinder
              theme="dark"
              showBoundaryStrip
              showPrintAction={false}
              showPriceLabel={false}
            />
          </div>
        </section>

        {/* Continuity & 3-Stage Delegation Progression */}
        <section className="band-paper-alt">
          <div className="container">
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                gap: "1.5rem",
                alignItems: "flex-end",
              }}
            >
              <div>
                <h2>A case manager leaves. The operating record does not.</h2>
                <p className="muted" style={{ marginTop: "1rem" }}>
                  Firms adopt Catena at their own pace without changing case
                  management systems. Start wherever backlogs slow your office
                  down, with milestone-earned terms built for small batches or
                  broader books.
                </p>
              </div>
              <Link href="/founding-firms" className="text-link-quiet">
                Explore Founding Program terms
              </Link>
            </div>

            <div className="progression-grid">
              <div className="progression-step">
                <span className="data-mono">01 · Five backlogged or stalled files</span>
                <h3 style={{ marginTop: "0.45rem" }}>
                  Start with a bounded 5-matter founding batch
                </h3>
                <p>
                  Send five delayed or turnover-impacted files to inspect how
                  itemized bill audits, Morning Glance decisions, and page-cited
                  demand drafting land in your office.
                </p>
              </div>
              <div className="progression-step">
                <span className="data-mono">
                  02 · Overflow or 30-day stall rule
                </span>
                <h3 style={{ marginTop: "0.45rem" }}>
                  Route aged queues automatically
                </h3>
                <p>
                  Apply a standing trigger so any file crossing 30 days without
                  record progress or carrying heavy provider follow-up moves to
                  Catena without draining firm paralegals.
                </p>
              </div>
              <div className="progression-step">
                <span className="data-mono">03 · Standing caseload</span>
                <h3 style={{ marginTop: "0.45rem" }}>
                  Protect firm-wide pre-lit velocity
                </h3>
                <p>
                  Carry an active caseload from treatment follow-through to
                  attorney-ready demand packages with clear legal boundaries and
                  an unbroken record even if staff changes.
                </p>
              </div>
            </div>

            <div
              style={{
                marginTop: "1.75rem",
                display: "flex",
                flexWrap: "wrap",
                gap: "1.25rem",
                alignItems: "center",
              }}
            >
              <TrackedLink
                href="/demo/catenamonday"
                className="text-link-quiet"
                ctaName="progression_watch_monday"
                eventName="demo_cta_clicked"
              >
                Watch 3-min walkthrough: Ninety seconds on Monday
              </TrackedLink>
            </div>
          </div>
        </section>

        {/* Dark Anchor Band 2: Founder Infrastructure Pedigree & Closing CTA */}
        <section id="founder" className="band-obsidian">
          <div className="container split-grid">
            <div>
              <h2>Built like payments infrastructure</h2>
              <p className="muted" style={{ marginTop: "1.15rem" }}>
                Catena is led by Brian McLeod, former Director of Engineering in
                Payments at Disney Streaming with prior engineering leadership
                at Payspan healthcare payment networks. The system treats every
                medical page, billing code, and approval boundary like an
                auditable financial ledger.
              </p>
            </div>
            <div>
              <h2>
                See a simulated Morning Glance and sample demand in fifteen
                minutes
              </h2>
              <p className="muted" style={{ marginTop: "1.15rem" }}>
                Inspect the operating flow, itemized audit trail, and complete
                draft demand package directly with no slide deck required.
              </p>
              <div
                style={{
                  marginTop: "1.75rem",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "1rem",
                  alignItems: "center",
                }}
              >
                <TrackedLink
                  href="/conversation?intent=walkthrough"
                  className="btn-primary"
                  ctaName="footer_walkthrough"
                  eventName="walkthrough_cta_clicked"
                >
                  Book a 15-minute walkthrough
                </TrackedLink>
                <TrackedLink
                  href="/records-to-demand"
                  className="text-link-quiet"
                  ctaName="footer_inspect_brief"
                  eventName="brief_inspection_clicked"
                >
                  Inspect a simulated demand package
                </TrackedLink>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
