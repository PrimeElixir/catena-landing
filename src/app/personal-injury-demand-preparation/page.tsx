import type { Metadata } from "next";
import Link from "next/link";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";
import { COMMERCIAL } from "@/data/commercial";
import { MATTER_2048_TOTALS } from "@/data/sample-matters";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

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

const PACKAGE_OVERVIEW = [
  {
    term: "Draft letter",
    headline: "Firm-formatted draft for counsel",
    note: "Prepared inside Catena's managed service; attorney sets the figure, edits, and sends.",
  },
  {
    term: "Chronology",
    headline: "Page-cited clinical timeline",
    note: "Every clinical entry and 1-page visual timeline resolves to a verified exhibit and page.",
  },
  {
    term: "Specials audit",
    headline: "Bill-to-visit reconciliation",
    note: "CMS-1500 and UB-04 line items matched against signed treatment notes, with exceptions separated.",
  },
  {
    term: "Open gaps",
    headline: "Explicit unresolved items list",
    note: "Missing notes, pending itemized bills, and cutoff choices are listed plainly rather than hidden.",
  },
] as const;

const READINESS_STEPS = [
  {
    eyebrow: "Active or backlogged entry",
    title: "Assign a file before every record is in",
    detail:
      "A tort-state pre-suit bodily injury matter can enter while treatment is still underway or provider requests remain outstanding. Identify known providers, expected date ranges, records on hand, and outstanding bills.",
    tone: "catena" as const,
  },
  {
    eyebrow: "Baseline inventory · 7-10 days",
    title: "See every open request and gap early",
    detail: COMMERCIAL.inventoryCommitment.primary,
    tone: "firm" as const,
  },
  {
    eyebrow: "Readiness boundary",
    title: "Drafting follows verified evidence and counsel direction",
    detail: `${COMMERCIAL.inventoryCommitment.boundary} Catena follows up on missing material and flags new treatment that changes readiness.`,
    tone: "firm" as const,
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
        {/* Band 1: Hero + Package Summary Card */}
        <section
          className="hero-section subpage-hero"
          data-site-section="demand-prep-hero"
        >
          <div className="container subpage-hero-grid">
            <div className="hero-left">
              <p className="hero-category">
                Demand preparation · Part of Catena&apos;s managed service
              </p>
              <h1>
                Personal injury demand preparation for plaintiff law firms
              </h1>
              <p className="hero-subcopy">
                Catena prepares a demand package in your firm&apos;s format as
                part of its managed pre-litigation service, not as a claimant
                template or a standalone letter-only shop. Work starts while
                medical records and itemized bills are still coming in, so
                counsel receives a draft, the cited evidence behind each line,
                and an explicit list of open items requiring legal judgment.
              </p>
              <div className="hero-cta-group">
                <TrackedLink
                  href="/records-to-demand#rtd-demand-binder"
                  className="btn-primary"
                  ctaName="demand_prep_inspect_sample"
                  eventName="brief_inspection_clicked"
                >
                  Inspect the simulated demand package
                </TrackedLink>
                <div className="subpage-inline-links">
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
                  Inspect Simulated Matter #2048 directly with no meeting
                  required.
                </p>
              </div>
            </div>

            <div
              className="subpage-terms-card"
              aria-label="What reaches counsel in a Catena demand package"
            >
              <div className="subpage-terms-head">
                <h2>What reaches your attorney&apos;s desk</h2>
                <span>Within managed pre-litigation</span>
              </div>
              <dl className="subpage-terms-list">
                {PACKAGE_OVERVIEW.map((row) => (
                  <div key={row.term} className="subpage-term-row">
                    <dt>{row.term}</dt>
                    <dd>
                      <strong>{row.headline}</strong>
                      <span>{row.note}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="subpage-terms-footnote">
                {COMMERCIAL.demandPackageDeliverable.draftingToolAlternative}
              </p>
            </div>
          </div>
        </section>

        {/* Band 2: Four Deliverable Components & Scope Boundary */}
        <section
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
                Demand drafting is included inside Catena&apos;s managed
                pre-litigation engagement so records, itemized bills, and draft
                claims stay reconciled from one evidence set. We do not offer
                claimant self-service templates or unverified standalone letter
                writing detached from provider follow-through.
              </p>
            </div>

            <div className="controls-grid-2">
              {COMMERCIAL.demandPackageDeliverable.components.map((comp) => (
                <div key={comp.title} className="control-card">
                  <h3>{comp.title}</h3>
                  <p>{comp.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Band 3: Dark Proof Band: Simulated Matter #2048 Bill-to-Visit Trace */}
        <section
          className="band-obsidian"
          data-site-section="demand-prep-matter-2048-trace"
        >
          <div className="container">
            <div className="subpage-band-head is-dark">
              <p className="hero-category">
                Simulated Matter #2048 · Briarwood Physical Therapy (Ex. D-B1)
              </p>
              <h2>What happens when billed visits and records disagree</h2>
              <p>
                In Catena&apos;s simulated August 10 interim example, Briarwood
                Physical Therapy submitted a 13-entry CPT ledger totaling
                $2,715.00. Catena separates non-clinical administrative charges
                from unsupported clinical visits so counsel sees exactly what is
                verified and what remains open.
              </p>
            </div>

            <div
              className="rtd-bridge-strip"
              aria-label="Simulated Matter #2048 Briarwood Physical Therapy reconciliation"
            >
              <div className="rtd-bridge-cell">
                <span>Excluded admin fee (separate)</span>
                <strong>$75.00</strong>
                <small>
                  06/18 ADMIN-NS no-show fee removed before clinical totals
                  ($2,640.00 across 12 billed therapy visits)
                </small>
              </div>
              <div className="rtd-bridge-cell is-verified">
                <span>11 of 12 visits supported</span>
                <strong>$2,420.00</strong>
                <small>
                  Matched to 11 signed daily SOAP notes (Ex. D-S1 to S11) inside{" "}
                  {MATTER_2048_TOTALS.verified} verified interim specials
                </small>
              </div>
              <div className="rtd-bridge-cell is-accent">
                <span>1 unsupported visit held out</span>
                <strong>$220.00</strong>
                <small>
                  07/19 CPT 97110 x 2 (Audit Flag #BV-07) held outside verified
                  specials while supplemental note chase stayed open
                </small>
              </div>
            </div>

            <div className="subpage-well">
              <div className="control-card">
                <h3>Why those two exclusions stay separate</h3>
                <p>
                  A $75.00 missed-appointment administrative fee is excluded
                  before clinical visit totals because no clinical treatment
                  occurred. The $220.00 charge for the July 19 visit is tracked
                  separately as an unsupported clinical visit (#BV-07) while
                  Catena pursues the missing signed SOAP note. Keeping those two
                  categories distinct lets counsel inspect the exact line,
                  underlying ledger, and follow-up record before deciding how to
                  use the draft.
                </p>
              </div>
            </div>

            <div className="subpage-dark-cta-row">
              <TrackedLink
                href="/records-to-demand#rtd-demand-binder"
                className="btn-primary"
                ctaName="demand_prep_trace_sample"
                eventName="brief_inspection_clicked"
              >
                Trace #BV-07 in Simulated Matter #2048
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

        {/* Band 4: When a Matter Enters & What Stays Open */}
        <section
          className="band-paper-alt"
          data-site-section="demand-prep-readiness"
        >
          <div className="container">
            <div className="subpage-band-head">
              <p className="hero-category">
                Readiness tracking · From open chase to attorney review
              </p>
              <h2>When to assign a matter and what stays visible</h2>
              <p>
                Firms do not need to finish every provider chase before handing
                a file into Catena&apos;s managed pre-litigation workflow.
                Unresolved items stay documented until verified or closed under
                counsel instruction.
              </p>
            </div>

            <div className="stack-map-list">
              {READINESS_STEPS.map((step) => (
                <div
                  key={step.title}
                  className={`stack-map-row is-${step.tone}`}
                >
                  <span className="stack-map-eyebrow">{step.eyebrow}</span>
                  <h3>{step.title}</h3>
                  <p>{step.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Band 5: Attorney Approval Boundary & Next Steps */}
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
                Your firm retains every client call, legal and clinical
                evaluation, demand figure, edit, release decision, and
                negotiation. Live work begins only after MSA, HIPAA BAA, Firm
                Policy Card execution, and a written start window.
              </p>
            </div>

            <div className="ownership-split-2">
              <div className="ownership-col ownership-col-catena">
                <p className="ownership-col-label">Catena handles</p>
                <ul className="ownership-list">
                  <li>
                    <strong>Evidence assembly &amp; bill-to-visit audit</strong>
                    <span>
                      Collects missing medical records and itemized bills,
                      reconciles CPT lines against signed clinical notes, and
                      indexes exhibits with page references.
                    </span>
                  </li>
                  <li>
                    <strong>Firm-formatted draft or reconciled packet</strong>
                    <span>
                      Prepares the draft demand package in your firm&apos;s
                      format with an explicit gaps list, or returns a clean
                      reconciled evidence packet if your firm drafts in its own
                      system.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="ownership-col ownership-col-firm">
                <p className="ownership-col-label">Your firm exclusively</p>
                <ul className="ownership-list">
                  <li>
                    <strong>Client calls, replies &amp; cutoff judgment</strong>
                    <span>
                      All client phone calls, free-text client replies,
                      treatment cutoff decisions, and medical or legal
                      evaluations remain strictly inside your office.
                    </span>
                  </li>
                  <li>
                    <strong>Demand amount, sending &amp; negotiation</strong>
                    <span>
                      Your attorney sets the demand figure, edits the letter,
                      decides when to send it, negotiates with the carrier, and
                      retains lien resolution and control of funds.
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="subpage-well">
              <div
                className="subpage-terms-card"
                aria-label="Founding five-matter managed engagement offer"
              >
                <div className="subpage-terms-head">
                  <h3>Start inside Catena&apos;s five-matter managed offer</h3>
                  <span>
                    {COMMERCIAL.fixedBaseFeeFormatted}/matter ·{" "}
                    {COMMERCIAL.foundingBatchTotalFormatted} base ·{" "}
                    {COMMERCIAL.scopeBounds.renewalPolicy}
                  </span>
                </div>
                <p className="subpage-card-copy">
                  Start with five eligible pre-suit bodily injury matters. The
                  founding rate is {COMMERCIAL.fixedBaseFeeFormatted} per
                  matter, a {COMMERCIAL.foundingBatchTotalFormatted} base for
                  all five. {COMMERCIAL.scopeBounds.renewalPolicy} Demand
                  preparation is included within this managed pre-litigation
                  engagement (not offered as standalone letter drafting). Scope
                  limits and additional costs apply (
                  {COMMERCIAL.scopeBounds.providersIncluded.toLowerCase()},{" "}
                  {COMMERCIAL.scopeBounds.pagesIncluded.toLowerCase()},{" "}
                  {COMMERCIAL.scopeBounds.durationIncluded.toLowerCase()};
                  additional providers {COMMERCIAL.scopeBounds.extraProviderFee}
                  ; provider copy and retrieval fees at cost; optional
                  continuation after month 6 at{" "}
                  {COMMERCIAL.scopeBounds.continuationFee}; optional add-on
                  services).{" "}
                  <Link href="/founding-firms#pricing" className="text-link">
                    Review full scope, fees and terms
                  </Link>
                  .
                </p>
                <p className="subpage-terms-footnote">
                  Live work begins only after MSA, HIPAA BAA, Firm Policy Card
                  execution, a written start window, and production and
                  compliance readiness. No client names or files are needed for
                  the walkthrough; do not send or upload live client files.
                </p>
              </div>
            </div>

            <div className="subpage-light-cta-row">
              <TrackedLink
                href="/records-to-demand#rtd-demand-binder"
                className="btn-primary"
                ctaName="demand_prep_bottom_sample"
                eventName="brief_inspection_clicked"
              >
                Inspect the simulated demand package
              </TrackedLink>
              <TrackedLink
                href="/conversation?intent=walkthrough"
                className="text-link"
                ctaName="demand_prep_walkthrough"
                eventName="walkthrough_cta_clicked"
              >
                Book or request a 15-minute walkthrough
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
