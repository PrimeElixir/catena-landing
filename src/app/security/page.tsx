import type { Metadata } from "next";
import Link from "next/link";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";
import { COMMERCIAL } from "@/data/commercial";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/security",
  title: "Data Handling, Security, and Bar Governance",
  description:
    "How Catena handles client medical records, HIPAA and BAA obligations, tenant isolation, model training exclusions, and ABA Formal Op. 512 legal boundaries.",
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: "/" },
  { name: "Security & Governance", path: "/security" },
]);

const PREWORK_GATES = [
  {
    label: "MSA executed",
    detail: "Scope, confidentiality, and firm ownership terms signed.",
  },
  {
    label: "HIPAA BAA signed",
    detail: "Business Associate obligations locked before any PHI moves.",
  },
  {
    label: "Firm Policy Card set",
    detail: "Prepay thresholds, check-in cadence, and escalation rules fixed.",
  },
  {
    label: "Start window agreed",
    detail: "Written start window confirmed prior to File 1 admission.",
  },
] as const;

export default function SecurityPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <RouteTelemetry route="security" />
      <main id="main-content" tabIndex={-1}>
        <section
          className="hero-section subpage-hero"
          data-site-section="security-gates"
        >
          <div className="container">
            <div className="subpage-hero-top">
              <p className="hero-category">
                Security, HIPAA &amp; bar governance
              </p>
              <h1>Data handling, privilege boundaries, and bar governance.</h1>
              <p className="hero-subcopy">
                Clear operational architecture for managing partners, firm
                counsel, and IT reviewers evaluating how{" "}
                {COMMERCIAL.contractingParty} handles live matter files.
              </p>
            </div>

            <div className="gate-strip" aria-label="Pre-work authorization gates before live files move">
              <div className="gate-strip-label">
                Required before any live file moves
              </div>
              <div className="gate-strip-grid">
                {PREWORK_GATES.map((gate) => (
                  <div key={gate.label} className="gate-step">
                    <strong>{gate.label}</strong>
                    <span>{gate.detail}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="band-paper-alt">
          <div className="container">
            <div className="subpage-band-head">
              <h2>Controls, boundaries, and what you can inspect</h2>
              <p>
                Every control below separates what Catena covers, where limits
                apply, and what is directly inspectable today versus executed
                before live File 1 admission.
              </p>
            </div>

            <div
              className="security-matrix-wrap"
              data-site-section="security-controls-matrix"
            >
              <table
                className="security-matrix-table"
                aria-label="Security, data handling, invoicing, and access controls"
              >
                <thead>
                  <tr>
                    <th scope="col">Control</th>
                    <th scope="col">What it covers</th>
                    <th scope="col">Limits &amp; boundaries</th>
                    <th scope="col">What you can inspect today</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row" data-label="Control">
                      <span className="sec-row-eyebrow">Data isolation</span>
                      <strong>Firm data separation &amp; HIPAA handling</strong>
                    </th>
                    <td data-label="What it covers">
                      Each law firm&apos;s medical scans, billing ledgers,
                      correspondence, and Firm Policy Card rules stay separated
                      per firm. HIPAA Business Associate obligations govern live
                      protected health information once executed.
                    </td>
                    <td data-label="Limits &amp; boundaries">
                      No live client files are admitted until the MSA, HIPAA
                      BAA, Firm Policy Card, written start window, and
                      Catena&apos;s pre-launch privacy, TCPA, discoverability,
                      and E&amp;O controls are complete. Catena does not claim
                      third-party SOC 2 or HITRUST certification today.
                    </td>
                    <td data-label="What you can inspect today">
                      Public{" "}
                      <Link href="/privacy" className="text-link">
                        Website Privacy Notice
                      </Link>{" "}
                      (website telemetry, fonts, and inquiry handling). Written
                      BAA, MSA, and isolation review is handled directly by{" "}
                      <Link
                        href="/conversation?intent=security"
                        className="text-link"
                      >
                        founder inquiry
                      </Link>{" "}
                      (no standalone downloadable BAA template or architecture
                      sheet is published on this site).
                    </td>
                  </tr>

                  <tr>
                    <th scope="row" data-label="Control">
                      <span className="sec-row-eyebrow">AI &amp; authority</span>
                      <strong>AI use &amp; attorney approval</strong>
                    </th>
                    <td data-label="What it covers">
                      Protected health information, firm records, and draft
                      materials are never retained or used to train public AI
                      models. No one from Catena ever calls clients, gives legal
                      advice, sets demand figures, or negotiates with insurers.
                    </td>
                    <td data-label="Limits &amp; boundaries">
                      Catena prepares evidence-cited drafts and runs operational
                      follow-ups under firm rules; licensed attorneys retain
                      legal judgment, final edits, and release authority.
                      Simulated web examples and sample packets illustrate
                      workflow format only and do not substantiate production
                      controls.
                    </td>
                    <td data-label="What you can inspect today">
                      Outward-vs-internal separation in the simulated{" "}
                      <Link href="/records-to-demand" className="text-link">
                        Records-to-Demand brief
                      </Link>{" "}
                      (Part I draft vs. Part II audit notes); live supervision
                      boundaries are fixed in your written Firm Policy Card
                      before File 1.
                    </td>
                  </tr>

                  <tr>
                    <th scope="row" data-label="Control">
                      <span className="sec-row-eyebrow">Bar ethics</span>
                      <strong>Fees, invoicing &amp; bar hygiene</strong>
                    </th>
                    <td data-label="What it covers">
                      Flat per-matter operating fees with no share of legal fees
                      (zero Rule 5.04 fee-splitting), pre-approved provider
                      retrieval and copy fees passed through at cost, and clean
                      line-item matter invoices structured for ABA Formal Op.
                      512 and Texas Ethics Op. 706 review.
                    </td>
                    <td data-label="Limits &amp; boundaries">
                      Catena never advises a firm to bill clients for
                      Catena&apos;s fees; the firm and its ethics counsel decide
                      overhead versus disclosed disbursement classification. No
                      standalone sample invoice specification file is published
                      today.
                    </td>
                    <td data-label="What you can inspect today">
                      Published{" "}
                      <Link
                        href="/founding-firms#pricing"
                        className="text-link"
                      >
                        Founding Program pricing and terms
                      </Link>{" "}
                      and the non-binding{" "}
                      <Link
                        href="/conversation?intent=loi"
                        className="text-link"
                      >
                        1-Page Founding LOI
                      </Link>{" "}
                      requested by email (creates no payment obligation; binding
                      terms sit in the definitive MSA).
                    </td>
                  </tr>

                  <tr>
                    <th scope="row" data-label="Control">
                      <span className="sec-row-eyebrow">Access lifecycle</span>
                      <strong>System access, audit trail &amp; revocation</strong>
                    </th>
                    <td data-label="What it covers">
                      Access scoped strictly to delegated matters, portable
                      folder returns alongside Clio, Filevine, Litify,
                      SmartAdvocate, CASEpeer, Neos, or shared folders,
                      timestamped retrieval and approval records, and clean
                      credential revocation upon accepted handover under the
                      five-matter engagement or cancellation.
                    </td>
                    <td data-label="Limits &amp; boundaries">
                      Direct CMS connectors are scoped with founding firms
                      before go-live rather than assumed turnkey. Other client
                      files and firm-wide accounting remain outside scope.
                    </td>
                    <td data-label="What you can inspect today">
                      Operational handoff, audit-trail, and revocation
                      disclosures below, plus{" "}
                      <Link href="/coexistence" className="text-link">
                        CMS Coexistence
                      </Link>{" "}
                      workflow boundaries and founder technical review by{" "}
                      <Link
                        href="/conversation?intent=security"
                        className="text-link"
                      >
                        written inquiry
                      </Link>
                      .
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div
              className="subpage-section-spacer"
              data-site-section="security-engagement-disclosures"
            >
              <div className="subpage-band-head">
                <h2>Engagement controls and CMS workflows</h2>
                <p>
                  Open any operational clause below for pre-admission handoff,
                  access scope, audit trail, and credential revocation details.
                </p>
              </div>

              <div className="subpage-disclosures-wide">
                <details className="subpage-disclosure">
                  <summary>
                    <span>How file one moves before live admission</span>
                    <span className="topic-chevron" aria-hidden="true" />
                  </summary>
                  <div className="subpage-disclosure-body">
                    <p>
                      {COMMERCIAL.fileOneHandoffNote} Works alongside Clio,
                      Filevine, SmartAdvocate, Litify, CASEpeer, Neos, or firm
                      shared folders through agreed intake handoffs, status
                      updates, and portable folder returns. Direct connectors
                      are scoped with founding firms before go-live.
                    </p>
                  </div>
                </details>

                <details className="subpage-disclosure">
                  <summary>
                    <span>Scoped access limited strictly to matters in scope</span>
                    <span className="topic-chevron" aria-hidden="true" />
                  </summary>
                  <div className="subpage-disclosure-body">
                    <p>
                      Operators and automated workflows interact strictly with
                      matters your firm places in scope. Other client files and
                      firm-wide accounting remain outside scope. Before live
                      work, {COMMERCIAL.contractingParty} and your firm execute
                      the MSA, HIPAA BAA, and Firm Policy Card and agree on a
                      start window in writing.
                    </p>
                  </div>
                </details>

                <details className="subpage-disclosure">
                  <summary>
                    <span>Direct audit trail on every retrieved return</span>
                    <span className="topic-chevron" aria-hidden="true" />
                  </summary>
                  <div className="subpage-disclosure-body">
                    <p>
                      Every retrieved bill line, clinical citation, and Morning
                      Glance approval carries a timestamp and responsible firm
                      reviewer name so your partner can verify origin quickly.
                    </p>
                  </div>
                </details>

                <details className="subpage-disclosure">
                  <summary>
                    <span>Clean revocation upon accepted handover or cancellation</span>
                    <span className="topic-chevron" aria-hidden="true" />
                  </summary>
                  <div className="subpage-disclosure-body">
                    <p>
                      Catena stops at accepted handover under the five-matter
                      engagement. Upon accepted handover or cancellation notice,
                      all records and chronologies return in your firm&apos;s
                      folder structure, open items are listed, and Catena
                      workspace credentials revoke cleanly.
                    </p>
                  </div>
                </details>
              </div>
            </div>
          </div>
        </section>

        <section
          className="band-paper"
          data-site-section="security-attorney-boundary"
        >
          <div className="container subpage-closing-split">
            <div>
              <h2>Attorney-only legal judgment boundary</h2>
              <p className="subpage-closing-copy">
                Catena&apos;s AI agents and operators never provide legal
                advice, make case-acceptance decisions, waive rights, set demand
                figures, or negotiate with insurers. Every demand package,
                chronology, and specials ledger arrives staged with verified
                page citations for licensed attorney review.
              </p>
            </div>
            <div className="subpage-terms-card">
              <h3>Request a pre-admission security &amp; governance review</h3>
              <p className="subpage-card-copy">
                Reviewing partners, firm counsel, and IT leads can send a
                written inquiry to {COMMERCIAL.contractingParty} to discuss
                HIPAA BAA readiness, tenant isolation design, and File 1 handoff
                scope directly with founder Brian McLeod before any live files
                move. Inquiries are answered by email (no automated file
                download or meeting required).
              </p>
              <div className="subpage-light-cta-row">
                <TrackedLink
                  href="/conversation?intent=security"
                  className="btn-primary"
                  ctaName="sec_packet"
                  eventName="security_packet_cta_clicked"
                >
                  Request security &amp; BAA review
                </TrackedLink>
                <Link href="/privacy" className="text-link">
                  Website Privacy Notice
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
