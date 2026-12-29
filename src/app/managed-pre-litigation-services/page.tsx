import type { Metadata } from "next";
import Link from "next/link";
import { ManagedAuditShowcase } from "@/components/ManagedAuditShowcase";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";
import { COMMERCIAL } from "@/data/commercial";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import "./managed.css";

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

const DELIVERABLE_STAGES = [
  {
    label: "Step 1",
    timing: "Days 7–10 after admission",
    title: "Baseline inventory",
    body: "Audits every known provider across admitted files and returns one clear inventory: what is on hand, what is missing, who owns each open item, and the next action.",
    isFinal: false,
  },
  {
    label: "Step 2",
    timing: "Active pre-suit lane",
    title: "Ongoing operational follow-through",
    body: "Catena actively chases missing charts and CMS-1500/UB-04 bills, rejects bare balance summaries, checks CPT lines against signed notes, runs agreed written check-ins, and routes fee or cutoff calls to your inbox. Works alongside Clio, Filevine, Litify, SmartAdvocate, CASEpeer, Neos, or shared folders with no system migration.",
    isFinal: false,
  },
  {
    label: "Step 3",
    timing: "When ready for drafting",
    title: "Attorney review package",
    body: "Once treatment, provider returns, and counsel direction allow drafting, Catena delivers a firm-formatted cited draft demand letter, page-cited chronology, reconciled specials audit, and explicit gaps list, or the same clean reconciled packet for your own drafting tool.",
    isFinal: true,
  },
] as const;

const BASELINE_INVENTORY_ROWS = [
  {
    matter: "Sample Matter #2048",
    issue:
      "Bare Ortho balance summary; missing Lindenwood ED chart/UB-04; 07/19 PT visit lacks signed note",
    owner: "Catena",
    ownerIsFirm: false,
    nextAction:
      "Itemized Ortho bill, ED chart/UB-04, and 07/19 PT note follow-ups active",
  },
  {
    matter: "Sample Matter #1982",
    issue:
      "Cedar Ridge ED sent notes without UB-04 facility bill; 3 silent pain-clinic portal denials",
    owner: "Catena (auth check with Maya Torres)",
    ownerIsFirm: false,
    nextAction: "Hospital billing follow-up and corrected HIPAA auth resubmission",
  },
  {
    matter: "Sample Matter #2012",
    issue:
      "4 August PT visits lack signed notes; treatment cutoff election pending",
    owner: "Kate Mercer (cutoff) · Catena (notes)",
    ownerIsFirm: true,
    nextAction:
      "Awaiting counsel direction on July 31 cutoff vs. waiting for August notes",
  },
  {
    matter: "Sample Matter #1894",
    issue:
      "Cinderbrook Neurology quoted $380 full chart above firm limit ($65 subset available)",
    owner: "Maya Torres, Paralegal",
    ownerIsFirm: true,
    nextAction:
      "Routed with fee notice excerpt; request sends immediately on firm approval",
  },
  {
    matter: "Sample Matter #2104",
    issue:
      "Mid-case staff turnover left an 18-day chiropractic gap and split UM policy threads",
    owner: "Catena",
    ownerIsFirm: false,
    nextAction:
      "Written treatment check-in active; Urgent Care and chiropractic follow-ups open",
  },
] as const;

const COMPARISON_ROWS = [
  {
    task: "Missing charts and itemized bills",
    retrieval: "Initial requests and retrieval",
    drafting: "Firm supplies complete file",
    catena: "Follow-up through verification or escalation",
  },
  {
    task: "Billed visits vs. signed notes",
    retrieval: "Usually outside scope",
    drafting: "Typically checked by firm",
    catena: "Line-by-line checks, unsupported charges held out",
  },
  {
    task: "Baseline gap inventory",
    retrieval: "Request status",
    drafting: "Complete file required",
    catena: "Days 7–10 after admission, with owners and next steps",
  },
  {
    task: "Cited draft or packet",
    retrieval: "Usually outside scope",
    drafting: "Draft from supplied file",
    catena: "Cited draft for counsel or reconciled packet",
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
        {/* Band 1: Opening Hero + Simulated Matter #2048 Reconciliation Card */}
        <section
          className="hero-section subpage-hero"
          data-site-section="managed-hero"
        >
          <div className="container subpage-hero-grid">
            <div className="hero-left">
              <p className="hero-category">For plaintiff personal injury firms</p>
              <h1>Managed pre-litigation for stalled files</h1>
              <p className="hero-subcopy">
                Catena follows treatment, pursues missing records and itemized
                bills, checks billed visits against signed notes, and prepares a
                cited draft demand package for attorney review.
              </p>
              <p className="mp3-hero-promise">
                Your firm keeps every client call and every legal decision.
              </p>
              <div className="hero-cta-group">
                <a href="#managed-proof" className="btn-primary">
                  Inspect Simulated Matter #2048
                </a>
                <div className="mp3-jump-links">
                  <a href="#managed-deliverables" className="text-link">
                    Day 7–10 inventory
                  </a>
                  <span className="link-dot" aria-hidden="true">
                    ·
                  </span>
                  <a href="#managed-options-comparison" className="text-link">
                    Compare service models
                  </a>
                  <span className="link-dot" aria-hidden="true">
                    ·
                  </span>
                  <a
                    href="#managed-how-to-start"
                    className="text-link mp3-jump-offer"
                  >
                    Start with five matters
                  </a>
                </div>
                <p className="hero-reassurance">
                  Simulated sample data below. No meeting required to inspect
                  the work.
                </p>
              </div>
            </div>

            <div
              className="mp3-recon-card"
              aria-label="Simulated Matter #2048 Briarwood Physical Therapy reconciliation card"
            >
              <div className="mp3-recon-head">
                <h2 className="mp3-recon-title">
                  Simulated Matter #2048 · Briarwood PT
                </h2>
                <span className="mp3-recon-badge">Aug 10 snapshot</span>
              </div>

              <div className="mp3-recon-rows">
                <div className="mp3-recon-row is-verified">
                  <div className="mp3-recon-row-label">
                    <strong>11 of 12 billed visits matched</strong>
                    <span>Signed daily SOAP notes (Ex. D-S1 to S11)</span>
                  </div>
                  <div className="mp3-recon-row-val">
                    <strong>$2,420</strong>
                    <small>Verified in specials</small>
                  </div>
                </div>

                <div className="mp3-recon-row is-held">
                  <div className="mp3-recon-row-label">
                    <strong>1 unsupported visit held out</strong>
                    <span>07/19 visit (#BV-07) · missing signed note</span>
                  </div>
                  <div className="mp3-recon-row-val">
                    <strong>$220</strong>
                    <small>Held out of specials</small>
                  </div>
                </div>

                <div className="mp3-recon-row is-excluded">
                  <div className="mp3-recon-row-label">
                    <strong>1 administrative fee excluded</strong>
                    <span>06/18 ADMIN-NS · missed-visit fee</span>
                  </div>
                  <div className="mp3-recon-row-val">
                    <strong>$75</strong>
                    <small>Excluded separately</small>
                  </div>
                </div>
              </div>

              <div className="mp3-recon-footer">
                <div>
                  <span className="mp3-recon-foot-kicker">Counsel decides</span>
                  <span className="mp3-recon-foot-main">
                    Hold for supplement or finalize draft
                  </span>
                </div>
                <div className="mp3-recon-foot-stat">
                  <span className="mp3-recon-foot-kicker">
                    Client calls by Catena
                  </span>
                  <span className="mp3-recon-foot-num">0</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Band 2: Interactive Evidence (Dark Obsidian) */}
        <section
          id="managed-proof"
          className="band-obsidian"
          data-site-section="managed-simulated-example"
        >
          <div className="container">
            <div className="subpage-band-head is-dark">
              <p className="hero-category">
                Interactive evidence · Simulated matters
              </p>
              <h2>
                See how Catena audits returns, preserves continuity, and
                protects firm authority
              </h2>
              <p>
                Switch between three simulated matters to see how Catena
                reconciles billing lines, keeps files moving through staff
                turnover, and routes provider fee approvals back to your team.
              </p>
            </div>

            <ManagedAuditShowcase />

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

        {/* Band 3: Deliverables & Baseline Inventory */}
        <section
          id="managed-deliverables"
          className="band-paper"
          data-site-section="managed-deliverables"
        >
          <div className="container">
            <div className="subpage-band-head">
              <p className="hero-category">
                Deliverables &amp; baseline inventory
              </p>
              <h2>Your first inventory in 7–10 days</h2>
              <p>
                We deliver the baseline inventory 7–10 days after each matter is
                admitted. Timing for a draft depends on treatment, provider
                responses and your attorney&apos;s instructions.
              </p>
            </div>

            <div className="milestone-grid-3">
              {DELIVERABLE_STAGES.map((stage) => (
                <div
                  key={stage.title}
                  className={`milestone-card${stage.isFinal ? " is-final" : ""}`}
                >
                  <div className="milestone-top">
                    <span className="stack-map-eyebrow">{stage.label}</span>
                    <span className="milestone-timing">{stage.timing}</span>
                  </div>
                  <h3>{stage.title}</h3>
                  <p className="subpage-card-copy">{stage.body}</p>
                </div>
              ))}
            </div>

            <div className="mp3-inventory-box">
              <div className="mp3-inventory-head">
                <h3>
                  Simulated Day 7–10 baseline inventory · 5 admitted matters
                </h3>
                <span className="mp3-inventory-tag">Simulated sample data</span>
              </div>

              {/* Desktop full 5-row inventory table */}
              <div className="mp3-table-wrap mp3-desktop-only">
                <table className="mp3-data-table mp3-inventory-table">
                  <thead>
                    <tr>
                      <th scope="col">Matter</th>
                      <th scope="col">Outstanding issue</th>
                      <th scope="col">Responsible party</th>
                      <th scope="col">Next action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {BASELINE_INVENTORY_ROWS.map((row) => (
                      <tr key={row.matter}>
                        <td>
                          <strong>{row.matter}</strong>
                        </td>
                        <td>{row.issue}</td>
                        <td>
                          <span
                            className={`mp3-owner-pill${row.ownerIsFirm ? " is-firm" : ""}`}
                          >
                            {row.owner}
                          </span>
                        </td>
                        <td>{row.nextAction}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Phone compact summary-first cards for all 5 matters with expandable next action */}
              <div className="mp3-mobile-inv-list mp3-mobile-only">
                {BASELINE_INVENTORY_ROWS.map((row) => (
                  <div key={row.matter} className="mp3-mobile-inv-card">
                    <div className="mp3-mobile-inv-top">
                      <strong>{row.matter}</strong>
                      <span
                        className={`mp3-owner-pill${row.ownerIsFirm ? " is-firm" : ""}`}
                      >
                        {row.owner}
                      </span>
                    </div>
                    <p className="mp3-mobile-inv-issue">{row.issue}</p>
                    <details className="mp3-mobile-details">
                      <summary>Next action</summary>
                      <div className="mp3-mobile-details-body">
                        <p>{row.nextAction}</p>
                      </div>
                    </details>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Band 4: Responsibilities & Boundaries */}
        <section
          id="managed-boundaries"
          className="band-paper-alt"
          data-site-section="managed-firm-boundaries"
        >
          <div className="container">
            <div className="subpage-band-head">
              <p className="hero-category">
                Responsibilities &amp; boundaries · Attorney authority preserved
              </p>
              <h2>Where Catena works, and where we stop</h2>
              <p>
                Catena runs persistent operational follow-through behind the
                scenes. Your office retains direct client communication and
                every clinical or legal decision.
              </p>
            </div>

            <div className="ownership-split-2">
              <div className="ownership-col ownership-col-catena">
                <p className="ownership-col-label">Catena handles</p>
                <ul className="ownership-list">
                  <li>
                    <strong>Provider follow-up &amp; itemized bills</strong>
                    <span>
                      Pursues missing medical records, CMS-1500/UB-04 bills, and
                      deficient returns across clinics and hospital billing
                      departments. Optional Firm-Vendor Mode also works
                      alongside an existing retrieval vendor.
                    </span>
                  </li>
                  <li>
                    <strong>Return audits &amp; cited draft packages</strong>
                    <span>
                      Reconciles billed visits against signed clinical notes,
                      strips non-clinical fees, logs open gaps with owners, and
                      prepares the firm-formatted draft demand package or
                      reconciled evidence packet.
                    </span>
                  </li>
                  <li>
                    <strong>Agreed written treatment check-ins</strong>
                    <span>
                      May send agreed firm-branded written check-ins with no
                      clinical details to track care. Catena does not call
                      clients.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="ownership-col ownership-col-firm">
                <p className="ownership-col-label">Your firm exclusively</p>
                <ul className="ownership-list">
                  <li>
                    <strong>All client calls &amp; written replies</strong>
                    <span>
                      Your staff handle every client phone call and every
                      written client reply. Check-ins pause immediately and
                      route a call brief when a client asks a question or goes
                      quiet past your Firm Policy Card limits.
                    </span>
                  </li>
                  <li>
                    <strong>Legal judgment &amp; treatment cutoff</strong>
                    <span>
                      Counsel evaluates medical and legal questions, resolves
                      open evidentiary choices, approves out-of-policy provider
                      fees, and decides when treatment is closed for drafting.
                    </span>
                  </li>
                  <li>
                    <strong>
                      Demand valuation, approval, sending &amp; negotiation
                    </strong>
                    <span>
                      Counsel sets the demand amount, makes final edits,
                      approves and sends the demand, negotiates with insurers,
                      and retains releases, subrogation/lien resolution, and
                      settlement funds.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Band 5: Hiring Comparison + Service Comparison Matrix */}
        <section
          id="managed-options-comparison"
          className="band-paper"
          data-site-section="managed-options-comparison"
        >
          <div className="container">
            <div className="mp3-hiring-box">
              <p className="hero-category">Staffing &amp; service comparison</p>
              <h2>Hire another paralegal, or hand off the work?</h2>
              <div className="mp3-hiring-cols">
                <p className="mp3-hiring-copy">
                  <strong>Hire</strong> when you need someone in-house to manage
                  client relationships and shifting priorities. That means an
                  ongoing payroll commitment and time to recruit and train.
                </p>
                <p className="mp3-hiring-copy">
                  <strong>Choose Catena</strong> when your team has client
                  relationships covered and wants us to take responsibility for
                  provider follow-up, records verification and demand
                  preparation. You pay per matter, starting with five.
                </p>
              </div>
              <div className="mp3-hiring-callout">
                <strong>Already recruiting?</strong>{" "}
                <Link href="/hiring" className="mp3-hiring-link">
                  Keep five files moving while you hire.
                </Link>
              </div>
            </div>

            <div className="mp3-compare-block">
              <div className="mp3-compare-head">
                <h3>Compare the three service models</h3>
                <p className="mp3-compare-qualifier">
                  Scope varies by provider and contract.
                </p>
              </div>

              <div className="mp3-table-wrap">
                <table className="mp3-data-table mp3-compare-table">
                  <thead>
                    <tr>
                      <th scope="col">Work</th>
                      <th scope="col">Records retrieval alone</th>
                      <th scope="col">Drafting from a complete file</th>
                      <th scope="col" className="is-catena">
                        Managed pre-litigation (Catena)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.task}>
                        <td
                          data-label="Work"
                          className="mp3-compare-task"
                        >
                          {row.task}
                        </td>
                        <td data-label="Records retrieval alone">
                          {row.retrieval}
                        </td>
                        <td data-label="Drafting from a complete file">
                          {row.drafting}
                        </td>
                        <td
                          data-label="Managed pre-litigation (Catena)"
                          className="is-catena"
                        >
                          {row.catena}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mp3-compare-note">
                <span>
                  Already using a records retrieval vendor or case management
                  system?
                </span>
                <Link href="/coexistence" className="text-link">
                  See CMS &amp; vendor coexistence
                </Link>
              </p>
            </div>
          </div>
        </section>

        {/* Band 6: Isolated Founding Offer & Conversion */}
        <section
          id="managed-how-to-start"
          className="band-paper-alt"
          data-site-section="managed-how-to-start"
        >
          <div className="container">
            <div className="subpage-band-head">
              <p className="hero-category">Founding offer · How to start</p>
              <h2>Start with five matters</h2>
            </div>

            <div className="subpage-well">
              <div
                className="mp3-offer-card"
                aria-label="Founding five-matter offer and prerequisites"
              >
                <div className="mp3-offer-grid">
                  <div className="mp3-offer-tile">
                    <span className="mp3-offer-kicker">Eligible scope</span>
                    <strong className="mp3-offer-value">
                      Five eligible matters
                    </strong>
                    <span className="mp3-offer-sub">
                      Pre-suit bodily injury matters
                    </span>
                  </div>

                  <div className="mp3-offer-tile is-accent">
                    <span className="mp3-offer-kicker">Founding rate</span>
                    <strong className="mp3-offer-value">
                      {COMMERCIAL.fixedBaseFeeFormatted} per matter
                    </strong>
                    <span className="mp3-offer-sub">
                      {COMMERCIAL.foundingBatchTotalFormatted} base for five
                    </span>
                  </div>

                  <div className="mp3-offer-tile">
                    <span className="mp3-offer-kicker">Terms</span>
                    <strong className="mp3-offer-value">
                      {b.renewalPolicy.replace(/\.$/, "")}
                    </strong>
                    <span className="mp3-offer-sub">
                      Scope limits and additional costs apply.
                    </span>
                  </div>
                </div>

                <p className="mp3-offer-link-row">
                  <TrackedLink
                    href="/founding-firms#pricing"
                    className="text-link"
                    ctaName="managed_prelit_pricing"
                    eventName="site_pricing_clicked"
                  >
                    See scope, fees and terms
                  </TrackedLink>
                </p>

                <p className="mp3-offer-prereqs">
                  Live work begins after signed MSA, HIPAA BAA, Firm Policy
                  Card, written start window, and readiness. No client names or
                  files are needed for the walkthrough; do not send or upload
                  live client files.
                </p>
              </div>
            </div>

            <div className="subpage-light-cta-row">
              <TrackedLink
                href="/conversation?intent=walkthrough"
                className="btn-primary"
                ctaName="managed_prelit_walkthrough"
                eventName="walkthrough_cta_clicked"
              >
                Book a 15-minute walkthrough
              </TrackedLink>
              <TrackedLink
                href="/records-to-demand#rtd-demand-binder"
                className="text-link"
                ctaName="managed_prelit_bottom_sample"
                eventName="brief_inspection_clicked"
              >
                Inspect the simulated demand package
              </TrackedLink>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
