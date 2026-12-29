import type { Metadata } from "next";
import Link from "next/link";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";
import { COMMERCIAL } from "@/data/commercial";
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

const BACKLOG_STEPS = [
  {
    eyebrow: "Step 1 · Pull three recent files",
    title: "Look at the last three files that missed a demand date",
    detail:
      "Do not evaluate outsourcing in the abstract. Pull the last three pre-suit matters where a demand slipped past your internal target date.",
    tone: "firm" as const,
  },
  {
    eyebrow: "Step 2 · Name the next unfinished task",
    title: "Check whether the file is records-ready or still waiting",
    detail:
      "If records and itemized bills are complete, the remaining task may be drafting. If a provider still owes a chart, itemized bill, or corrected ledger, drafting alone leaves the chase on your desk.",
    tone: "catena" as const,
  },
  {
    eyebrow: "Step 3 · Assign the owner",
    title: "See who actually follows up on every open return",
    detail:
      "Write down who calls the clinic, rejects a bare balance summary, reconciles returned pages against billed visits, and flags unresolved choices for your attorney.",
    tone: "firm" as const,
  },
] as const;

const SERVICE_OPTIONS = [
  {
    label: "Option 1",
    timing: "Records-only pull",
    title: "One-time records retrieval vendor",
    body: "Fits when your paralegals have capacity to audit every returned PDF, reject bare balance summaries, verify CPT lines against signed notes, and manage every follow-up deficiency themselves.",
    isCatena: false,
  },
  {
    label: "Option 2",
    timing: "Ready-file drafting",
    title: "Internal team or standalone drafting",
    body: "Fits when records and itemized bills are already complete and your attorney only needs a first draft. An internal team with capacity is a credible alternative, while standalone drafting leaves provider chases with your staff.",
    isCatena: false,
  },
  {
    label: "Option 3",
    timing: "Ongoing follow-through",
    title: "Managed pre-litigation operator (Catena)",
    body: "Fits when one team should follow treatment, pursue missing records and itemized bills, verify each return against visits, route unresolved choices back to your firm, and prepare the draft demand package. Optional Firm-Vendor Mode also works alongside an existing retrieval vendor.",
    isCatena: true,
  },
] as const;

const INCOMPLETE_FILE_QUESTIONS = [
  {
    title: "Who pursues the itemized bill?",
    detail:
      "Hand any prospective provider a fictional file with a bare balance summary instead of a CMS-1500 or UB-04. Ask who flags the deficiency, requests the itemized bill, and logs each follow-up.",
  },
  {
    title: "Who checks each return against billed visits?",
    detail:
      "Use an incomplete example with twelve billed therapy visits and eleven signed daily notes. Ask who catches the missing note before drafting begins instead of passing an unsupported charge into specials.",
  },
  {
    title: "What does your paralegal see while the file waits?",
    detail: `Within ${COMMERCIAL.milestones[0].timing.toLowerCase()}, Catena delivers a baseline inventory of known providers, records and bills on hand, open requests, gaps, owners, and next steps. ${COMMERCIAL.inventoryCommitment.boundary}`,
  },
  {
    title: "Who takes unresolved choices back to the firm?",
    detail:
      "When a provider stalls or a treatment cutoff question arises, Catena brings the open decision and supporting records back to your firm so counsel decides whether to wait or proceed.",
  },
] as const;

export default function ManagedPreLitigationServicesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <RouteTelemetry route="managed-pre-litigation-services" />
      <main id="main-content" tabIndex={-1}>
        {/* Band 1: Hero + Three-File Backlog Check */}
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
                itemized bills, audits what returns, and prepares a draft demand
                package for attorney review. Your team keeps every client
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
              className="stack-map-card"
              aria-label="Three-file backlog check for pre-litigation handoff"
            >
              <div className="stack-map-head">
                <h2>Choose the handoff that fits your backlog</h2>
                <span>3-file caseload test</span>
              </div>
              <div className="stack-map-list">
                {BACKLOG_STEPS.map((step) => (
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
          </div>
        </section>

        {/* Band 2: Three-Way Operating Model Comparison */}
        <section
          className="band-paper-alt"
          data-site-section="managed-options-comparison"
        >
          <div className="container">
            <div className="subpage-band-head">
              <p className="hero-category">
                Comparing ways to clear a pre-suit backlog
              </p>
              <h2>Three ways personal injury firms divide pre-suit work</h2>
              <p>
                A single records pull or one-off drafting assignment may be a
                poor fit if provider chases are what keep files from reaching
                demand. Confirm the exact scope with each provider before
                handing off active matters.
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

        {/* Band 3: Dark Proof Band: Test Any Provider on One Incomplete File */}
        <section
          className="band-obsidian"
          data-site-section="managed-incomplete-file-walkthrough"
        >
          <div className="container">
            <div className="subpage-band-head is-dark">
              <p className="hero-category">
                Operational due diligence · Simulated handoff test
              </p>
              <h2>Ask any provider to walk through one incomplete file</h2>
              <p>
                Before assigning live matters, walk through a fictional file
                with a balance summary, missing itemized bill, and an
                unsupported visit. A clear walkthrough should show who owns each
                step while the file is still waiting.
              </p>
            </div>

            <div className="controls-grid-2">
              {INCOMPLETE_FILE_QUESTIONS.map((item) => (
                <div key={item.title} className="control-card">
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </div>
              ))}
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
                href="/guides/personal-injury-demand-letter-checklist"
                className="text-link-on-dark"
              >
                Use the Five-File Demand Readiness Scorecard
              </Link>
            </div>
          </div>
        </section>

        {/* Band 4: What Your Firm Retains & Next Steps */}
        <section
          className="band-paper"
          data-site-section="managed-firm-boundaries"
        >
          <div className="container">
            <div className="subpage-band-head">
              <p className="hero-category">
                Clear ownership · Before any live file moves
              </p>
              <h2>What Catena handles vs. what stays with your firm</h2>
              <p>
                {COMMERCIAL.loiReadinessSummary} {COMMERCIAL.fileOneHandoffNote}
              </p>
            </div>

            <div className="ownership-split-2">
              <div className="ownership-col ownership-col-catena">
                <p className="ownership-col-label">Catena handles</p>
                <ul className="ownership-list">
                  <li>
                    <strong>Ongoing treatment &amp; provider follow-up</strong>
                    <span>
                      Written firm-branded check-ins (no medical details in the
                      message) and persistent provider retrieval for missing
                      records and itemized CMS-1500 or UB-04 bills.
                    </span>
                  </li>
                  <li>
                    <strong>Return verification &amp; gap tracking</strong>
                    <span>
                      Reconciles returned records against billed visits, flags
                      bare balance summaries or missing notes, and maintains a
                      live inventory with owners and next steps.
                    </span>
                  </li>
                  <li>
                    <strong>Demand package preparation</strong>
                    <span>
                      Prepares the draft demand package in your firm&apos;s
                      format (or a reconciled evidence packet for your own
                      drafting tool) once records are ready.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="ownership-col ownership-col-firm">
                <p className="ownership-col-label">Your firm exclusively</p>
                <ul className="ownership-list">
                  <li>
                    <strong>All client phone calls &amp; free-text replies</strong>
                    <span>
                      No one from Catena ever calls your clients. If a client
                      asks a question or goes quiet past your Firm Policy Card
                      limits, your staff receive a call brief.
                    </span>
                  </li>
                  <li>
                    <strong>Treatment cutoff &amp; legal judgment</strong>
                    <span>
                      Your attorney evaluates medical and legal issues, decides
                      when to close treatment for drafting, and resolves open
                      evidentiary choices.
                    </span>
                  </li>
                  <li>
                    <strong>Demand amount, sending &amp; negotiation</strong>
                    <span>
                      Your attorney sets the demand figure, edits and sends the
                      demand letter, negotiates with insurers, and retains lien
                      and disbursement control.
                    </span>
                  </li>
                </ul>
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
              <Link
                href="/personal-injury-demand-preparation"
                className="text-link"
              >
                See what demand preparation includes
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
