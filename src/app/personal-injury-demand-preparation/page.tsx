import type { Metadata } from "next";
import Link from "next/link";
import { DemandBinder } from "@/components/DemandBinder";
import { DemandHeroExcerpt } from "@/components/DemandHeroExcerpt";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";
import { COMMERCIAL } from "@/data/commercial";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import "./demand-prep.css";

const PATH = "/personal-injury-demand-preparation";

export const metadata: Metadata = buildPageMetadata({
  path: PATH,
  title: "Personal Injury Demand Preparation Services for Law Firms",
  description:
    "See what reaches counsel in Catena's managed pre-litigation service: a firm-formatted draft demand, page-cited chronology, reconciled specials, and gaps.",
  ogTitle:
    "Personal Injury Demand Preparation Services for Law Firms | Catena",
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: "/" },
  { name: "Personal Injury Demand Preparation", path: PATH },
]);

const READINESS_COLUMNS = [
  {
    step: "Step 1",
    title: "Assign during treatment",
    body: "Enter active or backlogged pre-suit bodily injury matters while care or provider requests are still open. Share known providers, date ranges, and files on hand.",
    isFinal: false,
  },
  {
    step: "Step 2",
    title: "See the baseline inventory 7–10 days after admission",
    body: "We deliver the baseline inventory 7–10 days after each matter is admitted, showing records and bills on hand, open requests, gaps, owners, and next steps.",
    isFinal: false,
  },
  {
    step: "Step 3",
    title: "Prepare a draft as evidence and counsel's direction allow",
    body: "Drafting follows verified treatment, provider returns, and your attorney's instructions. New treatment or supplemental billing is flagged as it arrives.",
    isFinal: true,
  },
] as const;

export default function PersonalInjuryDemandPreparationPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <RouteTelemetry route="personal-injury-demand-preparation" />
      <main id="main-content" tabIndex={-1}>
        {/* Band 1: Opening Hero + Simulated August 28 Letterhead Excerpt */}
        <section
          className="hero-section subpage-hero"
          data-site-section="demand-prep-hero"
        >
          <div className="container dp3-hero-grid">
            <div className="dp3-hero-intro">
              <p className="hero-category">
                For plaintiff personal injury firms
              </p>
              <h1>
                Personal injury demand preparation built on verified records
              </h1>
              <p className="hero-subcopy">
                Catena pursues missing records and itemized bills, verifies the
                evidence, and prepares a cited demand package in your
                firm&apos;s format as part of our managed pre-litigation
                service.
              </p>
              <p className="dp3-hero-promise">
                Your attorney controls the demand amount, final edits and
                release.
              </p>
            </div>

            <div className="dp3-hero-letter">
              <DemandHeroExcerpt />
            </div>

            <div className="dp3-hero-actions">
              <div className="hero-cta-group">
                <a href="#demand-prep-binder" className="btn-primary">
                  Inspect the simulated demand package
                </a>
                <div className="dp3-jump-links">
                  <Link
                    href="/managed-pre-litigation-services"
                    className="text-link"
                  >
                    Compare managed pre-litigation options
                  </Link>
                  <span className="link-dot" aria-hidden="true">
                    ·
                  </span>
                  <Link
                    href="/guides/personal-injury-demand-letter-checklist"
                    className="text-link"
                  >
                    Demand Letter Readiness checklist
                  </Link>
                </div>
                <p className="hero-reassurance">
                  Judge the writing, citations, and reconciliation directly with
                  no meeting required.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Band 2: Interactive August 28 Demand Package */}
        <section
          id="demand-prep-binder"
          className="band-paper-alt"
          data-site-section="demand-prep-deliverables"
        >
          <div className="container">
            <div className="subpage-band-head">
              <p className="hero-category">
                Attorney review package · Evidence before prose
              </p>
              <h2>Every section traces back to a verified source page</h2>
              <p>
                Our demand drafting services are built inside Catena&apos;s
                managed pre-litigation workflow so records, itemized bills, and
                draft claims stay verified from one evidence set. Inspect all
                four tabs of the simulated August 28 Matter #2048 handoff below.
              </p>
            </div>

            <div className="dp3-binder-wrap">
              <DemandBinder
                id="demand-prep-binder-panel"
                variant="handoff_aug28"
                theme="light"
                showBoundaryStrip={false}
                showPriceLabel={false}
                telemetrySource="demand_preparation"
              />
            </div>
          </div>
        </section>

        {/* Band 3: Short Dark Section: Dated Reconciliation */}
        <section
          id="demand-prep-reconciliation"
          className="band-obsidian"
          data-site-section="demand-prep-matter-2048-trace"
        >
          <div className="container">
            <div className="subpage-band-head is-dark">
              <p className="hero-category">
                Simulated Matter #2048 · Dated reconciliation
              </p>
              <h2>What changed before attorney review?</h2>
              <p>
                Follow how verified medical specials moved from the August 10
                interim snapshot to the August 28 attorney handoff while
                unsupported charges stayed excluded.
              </p>
            </div>

            <div className="dp3-dated-grid">
              <div className="dp3-dated-card">
                <span className="dp3-dated-kicker">August 10</span>
                <h3>August 10 · $9,640 verified.</h3>
                <p>
                  Counsel requested an interim draft and held release while the
                  hospital records and bill were outstanding.
                </p>
              </div>

              <div className="dp3-dated-card">
                <span className="dp3-dated-kicker">August 20</span>
                <h3>August 20 · $220 remained excluded.</h3>
                <p>
                  Three follow-ups produced no signed note. Catena closed the
                  request under the firm&apos;s instructions. The separate $75
                  missed-visit fee also stayed out.
                </p>
              </div>

              <div className="dp3-dated-card is-final">
                <span className="dp3-dated-kicker">August 28</span>
                <h3>August 28 · $13,060 verified.</h3>
                <p>
                  The hospital chart and $3,420 bill cleared August 27 and
                  explain the entire increase. Counsel still decides the amount,
                  terms and release.
                </p>
              </div>
            </div>

            <p className="dp3-math-strip">
              <strong>Verified August 28 total:</strong> $1,180 + $4,200 +
              $1,840 + $2,420 + $3,420 = <strong>$13,060</strong> ·{" "}
              <strong>Briarwood PT:</strong> $2,715 &minus; $75 &minus; $220 ={" "}
              $2,420.
            </p>

            <div className="subpage-dark-cta-row">
              <TrackedLink
                href="/records-to-demand#rtd-demand-binder"
                className="btn-primary"
                ctaName="demand_prep_trace_sample"
                eventName="brief_inspection_clicked"
              >
                Inspect the full simulated brief
              </TrackedLink>
              <Link
                href="/records-to-demand#request-sample-pdf"
                className="text-link-on-dark"
              >
                Request the 10-page August 28 simulated PDF
              </Link>
            </div>
          </div>
        </section>

        {/* Band 4: Readiness Progression (3 Compact Columns) */}
        <section
          className="band-paper-alt"
          data-site-section="demand-prep-readiness"
        >
          <div className="container">
            <div className="subpage-band-head">
              <p className="hero-category">
                Readiness progression · Included in managed pre-litigation
              </p>
              <h2>When to assign a matter and what stays visible</h2>
              <p>
                Unlike a standalone personal injury demand letter service that
                waits for your team to finish chasing records, Catena enters
                while treatment or provider requests are still open. Only the
                baseline inventory carries the 7–10-day timing.
              </p>
            </div>

            <div className="milestone-grid-3">
              {READINESS_COLUMNS.map((col) => (
                <div
                  key={col.step}
                  className={`milestone-card${col.isFinal ? " is-final" : ""}`}
                >
                  <div className="milestone-top">
                    <span className="stack-map-eyebrow">{col.step}</span>
                  </div>
                  <h3>{col.title}</h3>
                  <p className="subpage-card-copy">{col.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Band 5: Concise Responsibilities Split */}
        <section
          className="band-paper"
          data-site-section="demand-prep-attorney-boundary"
        >
          <div className="container">
            <div className="subpage-band-head">
              <p className="hero-category">
                Attorney-owned advocacy · Clear stopping line
              </p>
              <h2>Who approves the demand?</h2>
              <p>
                Catena prepares verified evidence and cited drafts behind the
                scenes. Every client conversation and every legal decision stays
                inside your office.
              </p>
            </div>

            <div className="ownership-split-2">
              <div className="ownership-col ownership-col-catena">
                <p className="ownership-col-label">Catena handles</p>
                <ul className="ownership-list">
                  <li>
                    <strong>Records &amp; billing verification</strong>
                    <span>
                      Follows up with providers for missing medical records and
                      itemized bills, reconciles billed visits against signed
                      notes, and separates unsupported charges.
                    </span>
                  </li>
                  <li>
                    <strong>Cited draft or reconciled packet</strong>
                    <span>
                      Prepares a firm-formatted cited demand package with
                      chronology and specials audit, or delivers the same
                      reconciled evidence packet for firms using their own
                      drafting tools.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="ownership-col ownership-col-firm">
                <p className="ownership-col-label">Your firm exclusively</p>
                <ul className="ownership-list">
                  <li>
                    <strong>
                      Client calls, replies &amp; clinical or legal judgments
                    </strong>
                    <span>
                      Your team handles all client phone calls and written
                      replies, clinical and legal evaluations, and treatment
                      cutoff decisions.
                    </span>
                  </li>
                  <li>
                    <strong>
                      Valuation, editing, release, negotiation, liens &amp;
                      funds
                    </strong>
                    <span>
                      Your attorney sets the demand amount, edits and releases
                      the demand, negotiates with insurers, and retains lien
                      resolution and control of funds.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Band 6: Isolated 3-Column Founding Offer & Reversed Closing CTAs */}
        <section
          id="demand-prep-offer"
          className="band-paper-alt"
          data-site-section="demand-prep-offer"
        >
          <div className="container">
            <div
              className="dp3-offer-card"
              aria-label="Founding five-matter managed engagement offer"
            >
              <div className="dp3-offer-head">
                <h3>Start inside the managed five-matter offer</h3>
                <span>Included in managed service · Not standalone drafting</span>
              </div>

              <div className="dp3-offer-grid">
                <div className="dp3-offer-tile">
                  <span className="dp3-offer-kicker">Eligible scope</span>
                  <strong className="dp3-offer-value">
                    5 eligible pre-suit matters
                  </strong>
                  <span className="dp3-offer-sub">
                    Bodily injury matters inside Catena&apos;s managed
                    pre-litigation service
                  </span>
                </div>

                <div className="dp3-offer-tile is-accent">
                  <span className="dp3-offer-kicker">Founding rate</span>
                  <strong className="dp3-offer-value">
                    {COMMERCIAL.fixedBaseFeeFormatted} per matter
                  </strong>
                  <span className="dp3-offer-sub">
                    {COMMERCIAL.foundingBatchTotalFormatted} base for five
                  </span>
                </div>

                <div className="dp3-offer-tile">
                  <span className="dp3-offer-kicker">Terms</span>
                  <strong className="dp3-offer-value">
                    {COMMERCIAL.scopeBounds.renewalPolicy.replace(/\.$/, "")}
                  </strong>
                  <span className="dp3-offer-sub">
                    Scope limits and additional costs apply.
                  </span>
                </div>
              </div>

              <p className="dp3-offer-link-row">
                <TrackedLink
                  href="/founding-firms#pricing"
                  className="text-link"
                  ctaName="demand_prep_pricing"
                  eventName="site_pricing_clicked"
                >
                  See scope, fees and terms
                </TrackedLink>
              </p>

              <p className="dp3-offer-prereqs">
                Live work begins after signed MSA, HIPAA BAA, Firm Policy Card,
                written start window, and readiness. No client names or files
                are needed for the walkthrough; do not send or upload live
                client files.
              </p>
            </div>

            <div className="subpage-light-cta-row">
              <TrackedLink
                href="/conversation?intent=walkthrough"
                className="btn-primary"
                ctaName="demand_prep_walkthrough"
                eventName="walkthrough_cta_clicked"
              >
                Book a 15-minute walkthrough
              </TrackedLink>
              <TrackedLink
                href="/records-to-demand#rtd-demand-binder"
                className="text-link"
                ctaName="demand_prep_bottom_sample"
                eventName="brief_inspection_clicked"
              >
                Inspect the simulated demand package
              </TrackedLink>
              <Link
                href="/managed-pre-litigation-services"
                className="text-link"
              >
                Compare managed pre-litigation options
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
