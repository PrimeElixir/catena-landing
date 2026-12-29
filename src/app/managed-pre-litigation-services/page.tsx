import type { Metadata } from "next";
import Link from "next/link";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";
import { COMMERCIAL } from "@/data/commercial";
import { MATTER_2048_TOTALS } from "@/data/sample-matters";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

const PATH = "/managed-pre-litigation-services";

export const metadata: Metadata = buildPageMetadata({
  path: PATH,
  title: "Managed Pre-Litigation Services for Personal Injury Firms",
  description:
    "Compare managed pre-litigation operations, records retrieval, and internal drafting. See who pursues itemized bills and returns open choices to counsel.",
  ogTitle:
    "Managed Pre-Litigation Services for Personal Injury Firms | Catena",
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: "/" },
  { name: "Managed Pre-Litigation Services", path: PATH },
]);

const OPERATING_SUMMARY = [
  {
    term: "Provider chases",
    headline: "Persistent records & itemized billing follow-up",
    note: "Catena pursues missing charts, CMS-1500/UB-04 bills, and deficient returns on assigned files.",
  },
  {
    term: "Return audit",
    headline: "Every billed line checked against notes",
    note: "Unsupported visits and bare balance summaries are flagged instead of carried into specials.",
  },
  {
    term: "Day 7-10 inventory",
    headline: "Full baseline inventory after admission",
    note: "Shows providers, records and bills on hand, missing items, owners, and next steps (inventory only).",
  },
  {
    term: "Firm authority",
    headline: "Zero client calls from Catena",
    note: "Your firm keeps all client calls, written replies, legal judgment, demand figure, sending, and negotiation.",
  },
] as const;

const DELIVERABLE_STAGES = [
  {
    eyebrow: "7-10 days after matter admission",
    title: "Baseline inventory with owners and next steps",
    detail: `${COMMERCIAL.inventoryCommitment.primary} ${COMMERCIAL.inventoryCommitment.boundary}`,
    tone: "catena" as const,
  },
  {
    eyebrow: "Existing stack fit",
    title: "Keep your current case management system",
    detail:
      "Works alongside Clio, Filevine, Litify, SmartAdvocate, CASEpeer, Neos, or shared folders. Open decisions and supporting records arrive through tools your team already uses, with no system migration.",
    tone: "firm" as const,
  },
  {
    eyebrow: "Attorney review package",
    title: "Cited draft demand or reconciled evidence packet",
    detail:
      "Once treatment, provider returns, and counsel direction allow drafting, Catena delivers a firm-formatted draft demand letter, page-cited chronology, reconciled specials audit, and explicit gaps list, or the same clean reconciled evidence packet for your own drafting tool.",
    tone: "firm" as const,
  },
] as const;

const SERVICE_OPTIONS = [
  {
    label: "Option 1",
    timing: "Retrieval alone",
    title: "One-time records retrieval vendor",
    body: "Fits when your paralegals have capacity to audit every returned PDF, reject bare balance summaries, verify CPT lines against signed clinical notes, and chase every open deficiency internally.",
    isCatena: false,
  },
  {
    label: "Option 2",
    timing: "Complete-file drafting",
    title: "Drafting from a complete file",
    body: "Fits when records and itemized bills are already complete and your attorney only needs a first draft from an internal team or drafting tool. Ongoing provider follow-up stays on your staff.",
    isCatena: false,
  },
  {
    label: "Option 3",
    timing: "Ongoing follow-through",
    title: "Managed pre-litigation operator (Catena)",
    body: "Fits when one team should follow treatment, pursue missing records and itemized bills, verify each return against visits, route unresolved choices back to counsel, and prepare the cited draft package. Optional Firm-Vendor Mode also works alongside an existing retrieval vendor.",
    isCatena: true,
  },
] as const;

export default function ManagedPreLitigationServicesPage() {
  const b = COMMERCIAL.scopeBounds;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <RouteTelemetry route="managed-pre-litigation-services" />
      <main id="main-content" tabIndex={-1}>
        {/* Band 1: Opening */}
        <section
          className="hero-section subpage-hero"
          data-site-section="managed-hero"
        >
          <div className="container subpage-hero-grid">
            <div className="hero-left">
              <p className="hero-category">
                Managed pre-litigation · Plaintiff personal injury firms
              </p>
              <h1>Which pre-litigation work can your firm hand off?</h1>
              <p className="hero-subcopy">
                Catena provides managed pre-litigation operations for plaintiff
                personal injury firms. Assign a group of pre-suit matters and
                Catena follows treatment, pursues missing medical records and
                itemized bills, audits what returns, and prepares a cited draft
                demand package for attorney review. Your team keeps every client
                relationship and every legal decision.
              </p>
              <div className="hero-cta-group">
                <TrackedLink
                  href="/records-to-demand#rtd-demand-binder"
                  className="btn-primary"
                  ctaName="managed_prelit_inspect_sample"
                  eventName="brief_inspection_clicked"
                >
                  Inspect the simulated demand package
                </TrackedLink>
                <div className="subpage-inline-links">
                  <Link
                    href="/personal-injury-demand-preparation"
                    className="text-link"
                  >
                    See what demand preparation includes
                  </Link>
                  <span className="link-dot" aria-hidden="true">
                    ·
                  </span>
                  <Link href="/coexistence" className="text-link">
                    CMS &amp; paralegal coexistence
                  </Link>
                </div>
                <p className="hero-reassurance">
                  Inspect Simulated Matter #2048 first with no meeting required.
                </p>
              </div>
            </div>

            <div
              className="subpage-terms-card"
              aria-label="Managed pre-litigation operating summary"
            >
              <div className="subpage-terms-head">
                <h2>What handing off provider follow-up covers</h2>
                <span>Plaintiff PI pre-suit</span>
              </div>
              <dl className="subpage-terms-list">
                {OPERATING_SUMMARY.map((row) => (
                  <div key={row.term} className="subpage-term-row">
                    <dt>{row.term}</dt>
                    <dd>
                      <strong>{row.headline}</strong>
                      <span>{row.note}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* Band 2: Who does what */}
        <section
          className="band-paper-alt"
          data-site-section="managed-firm-boundaries"
        >
          <div className="container">
            <div className="subpage-band-head">
              <p className="hero-category">
                Clear division of labor · Attorney authority preserved
              </p>
              <h2>Who does what on every assigned matter</h2>
              <p>
                Catena executes the operational follow-through behind the scenes
                while your office retains direct client communication and every
                clinical or legal call.
              </p>
            </div>

            <div className="ownership-split-2">
              <div className="ownership-col ownership-col-catena">
                <p className="ownership-col-label">Catena handles</p>
                <ul className="ownership-list">
                  <li>
                    <strong>Provider follow-up &amp; itemized bills</strong>
                    <span>
                      Follows up persistently with providers for missing medical
                      records and itemized CMS-1500 or UB-04 billing instead of
                      accepting bare balance summaries.
                    </span>
                  </li>
                  <li>
                    <strong>Return checks &amp; cited draft preparation</strong>
                    <span>
                      Checks every returned record against billed visits, logs
                      gaps with owners and next steps, and prepares the draft
                      demand package in your firm&apos;s format (or a reconciled
                      evidence packet for your drafting tool).
                    </span>
                  </li>
                  <li>
                    <strong>Agreed firm-branded written check-ins</strong>
                    <span>
                      May send agreed firm-branded written check-ins with no
                      clinical details. Catena never calls clients.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="ownership-col ownership-col-firm">
                <p className="ownership-col-label">Your firm exclusively</p>
                <ul className="ownership-list">
                  <li>
                    <strong>All client phone calls &amp; written replies</strong>
                    <span>
                      Your staff handle every client phone call and every
                      written client reply. Check-ins pause immediately and
                      route a call brief when a client asks a question or goes
                      quiet past your Firm Policy Card limits.
                    </span>
                  </li>
                  <li>
                    <strong>Treatment cutoff &amp; legal judgment</strong>
                    <span>
                      Counsel evaluates medical and legal issues, resolves open
                      evidentiary choices, and decides when treatment is closed
                      for drafting.
                    </span>
                  </li>
                  <li>
                    <strong>Edits, demand amount, sending &amp; negotiation</strong>
                    <span>
                      Counsel controls final edits, sets the demand figure,
                      sends the demand letter, negotiates with insurers, and
                      retains releases, lien resolution, and control of funds.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Band 3: What the team receives */}
        <section className="band-paper" data-site-section="managed-deliverables">
          <div className="container">
            <div className="subpage-band-head">
              <p className="hero-category">
                Concrete deliverables · Clear timing boundaries
              </p>
              <h2>What your team receives as files move forward</h2>
              <p>
                Within 7-10 days after matter admission, your paralegal sees the
                full provider and gap picture. Only the baseline inventory has
                that timing; later deliverables depend on ongoing treatment,
                provider responses, and counsel&apos;s instructions.
              </p>
            </div>

            <div className="stack-map-list">
              {DELIVERABLE_STAGES.map((stage) => (
                <div
                  key={stage.title}
                  className={`stack-map-row is-${stage.tone}`}
                >
                  <span className="stack-map-eyebrow">{stage.eyebrow}</span>
                  <h3>{stage.title}</h3>
                  <p>{stage.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Band 4: See the work (Dark Proof Band: Simulated Matter #2048 Exception) */}
        <section
          className="band-obsidian"
          data-site-section="managed-simulated-example"
        >
          <div className="container">
            <div className="subpage-band-head is-dark">
              <p className="hero-category">
                See the work · Simulated Matter #2048 (Briarwood Physical
                Therapy)
              </p>
              <h2>How one simulated billing exception is handled</h2>
              <p>
                In Catena&apos;s simulated August 10 interim example (Ex. D-B1),
                Briarwood Physical Therapy billed 12 therapy visits alongside a
                separate $75.00 no-show fee, but only 11 visits had signed daily
                notes. Here is what stays verified, what stays held out, and
                what returns to counsel.
              </p>
            </div>

            <div
              className="rtd-bridge-strip"
              aria-label="Simulated Matter #2048 Briarwood Physical Therapy exception handling"
            >
              <div className="rtd-bridge-cell is-verified">
                <span>11 of 12 billed visits supported</span>
                <strong>$2,420.00</strong>
                <small>
                  Reconciled to 11 signed daily SOAP notes (Ex. D-S1 to S11)
                  inside {MATTER_2048_TOTALS.verified} verified interim specials
                  ($75.00 non-clinical 06/18 ADMIN-NS fee separately excluded)
                </small>
              </div>
              <div className="rtd-bridge-cell is-accent">
                <span>1 unsupported visit held out</span>
                <strong>$220.00</strong>
                <small>
                  07/19 visit (Audit Flag #BV-07) stays out of the verified
                  specials total while Catena pursues the missing signed note
                  from the clinic
                </small>
              </div>
              <div className="rtd-bridge-cell">
                <span>Returned to counsel</span>
                <strong>Explicit choice</strong>
                <small>
                  Counsel receives the reconciled ledger, provider follow-up
                  log, and open gap so your attorney decides whether to hold or
                  proceed
                </small>
              </div>
            </div>

            <div className="subpage-well">
              <div className="control-card">
                <h3>Who chases the missing note and who makes the call</h3>
                <p>
                  Catena owns the clinic chase for the missing July 19 SOAP note
                  and keeps the $220.00 charge out of verified specials until
                  signed documentation arrives. Counsel receives the underlying
                  bill, note inventory, and follow-up record in the binder and
                  keeps full authority over whether to wait for the supplement
                  or finalize the demand without it.
                </p>
              </div>
            </div>

            <div className="subpage-dark-cta-row">
              <TrackedLink
                href="/records-to-demand#rtd-demand-binder"
                className="btn-primary"
                ctaName="managed_prelit_dark_sample"
                eventName="brief_inspection_clicked"
              >
                Inspect Simulated Matter #2048 binder
              </TrackedLink>
              <Link
                href="/personal-injury-demand-preparation"
                className="text-link-on-dark"
              >
                See how demand preparation traces every line
              </Link>
            </div>
          </div>
        </section>

        {/* Band 5: Which approach fits */}
        <section
          className="band-paper-alt"
          data-site-section="managed-options-comparison"
        >
          <div className="container">
            <div className="subpage-band-head">
              <p className="hero-category">
                Comparing ways to manage pre-suit caseloads
              </p>
              <h2>Which approach fits your team</h2>
              <p>
                Each operating model fits a different bottleneck. Confirm the
                exact scope of records follow-up, return verification, and
                drafting ownership before choosing how to divide work.
              </p>
            </div>

            <div className="milestone-grid-3">
              {SERVICE_OPTIONS.map((opt) => (
                <div
                  key={opt.title}
                  className={`milestone-card${opt.isCatena ? " is-final" : ""}`}
                >
                  <div className="milestone-top">
                    <span className="stack-map-eyebrow">{opt.label}</span>
                    <span className="milestone-timing">{opt.timing}</span>
                  </div>
                  <h3>{opt.title}</h3>
                  <p className="subpage-card-copy">{opt.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Band 6: How to start (Five-Matter Founding Offer + Prerequisites) */}
        <section className="band-paper" data-site-section="managed-how-to-start">
          <div className="container">
            <div className="subpage-band-head">
              <p className="hero-category">
                How to start · Founding five-matter engagement
              </p>
              <h2>Start with five eligible pre-suit matters</h2>
              <p>
                Start with five eligible pre-suit bodily injury matters. The
                founding rate is {COMMERCIAL.fixedBaseFeeFormatted} per matter,
                a {COMMERCIAL.foundingBatchTotalFormatted} base for all five.{" "}
                {b.renewalPolicy}
              </p>
            </div>

            <div className="subpage-well">
              <div
                className="subpage-terms-card"
                aria-label="Founding five-matter offer summary and prerequisites"
              >
                <div className="subpage-terms-head">
                  <h3>Founding five-matter base &amp; prerequisites</h3>
                  <span>
                    {COMMERCIAL.fixedBaseFeeFormatted}/matter ·{" "}
                    {COMMERCIAL.foundingBatchTotalFormatted} base ·{" "}
                    {b.renewalPolicy}
                  </span>
                </div>
                <dl className="subpage-terms-list">
                  <div className="subpage-term-row">
                    <dt>Founding base</dt>
                    <dd>
                      <strong>
                        {COMMERCIAL.fixedBaseFeeFormatted} per matter (
                        {COMMERCIAL.foundingBatchTotalFormatted} base for five
                        matters)
                      </strong>
                      <span>
                        {b.matterType} ({b.claimants}, {b.incidents}) · 30/30/40
                        delivery milestones · {b.renewalPolicy}
                      </span>
                    </dd>
                  </div>
                  <div className="subpage-term-row">
                    <dt>Scope limits &amp; additional costs</dt>
                    <dd>
                      <strong>
                        {b.providersIncluded} · {b.pagesIncluded} ·{" "}
                        {b.durationIncluded}
                      </strong>
                      <span>
                        Scope limits and additional costs apply: additional
                        providers {b.extraProviderFee}, provider copy and
                        retrieval fees passed through at cost, optional
                        month-to-month continuation after month 6 at{" "}
                        {b.continuationFee}, and optional add-on services.{" "}
                        <Link href="/founding-firms#pricing" className="text-link">
                          View full scope, fees and terms
                        </Link>
                      </span>
                    </dd>
                  </div>
                  <div className="subpage-term-row">
                    <dt>Before live work begins</dt>
                    <dd>
                      <strong>
                        MSA, HIPAA BAA, Firm Policy Card &amp; written start
                        window
                      </strong>
                      <span>
                        Both parties execute the agreements, agree on a start
                        window in writing, and Catena completes production and
                        compliance readiness before any live matter is admitted.
                        No client names or files are needed for the walkthrough;
                        do not send or upload live client files here.
                      </span>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="subpage-light-cta-row">
              <TrackedLink
                href="/records-to-demand#rtd-demand-binder"
                className="btn-primary"
                ctaName="managed_prelit_bottom_sample"
                eventName="brief_inspection_clicked"
              >
                Inspect the simulated demand package
              </TrackedLink>
              <TrackedLink
                href="/conversation?intent=walkthrough"
                className="text-link"
                ctaName="managed_prelit_walkthrough"
                eventName="walkthrough_cta_clicked"
              >
                Book or request a 15-minute walkthrough
              </TrackedLink>
              <Link href="/founding-firms#pricing" className="text-link">
                Scope, fees and terms
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
