import type { Metadata } from "next";
import Link from "next/link";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";
import { BOUNDARIES } from "@/data/boundaries";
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
        <section className="hero-section subpage-hero">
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
              <h2>Three structural isolation guarantees</h2>
              <p>
                Built for plaintiff medical records, strict firm boundaries, and
                clean revocation on handover.
              </p>
            </div>

            <div className="ownership-grid-3-light">
              <article className="ownership-card-light is-catena">
                <span className="ownership-card-eyebrow">
                  Isolated Tenant Storage
                </span>
                <h3>Firm records never cross tenant boundaries</h3>
                <p>
                  Each law firm&apos;s medical scans, correspondence, billing
                  ledgers, and operating preferences stay isolated per firm.
                </p>
              </article>

              <article className="ownership-card-light is-catena">
                <span className="ownership-card-eyebrow">
                  Zero Public Model Training
                </span>
                <h3>No public AI training on client files</h3>
                <p>
                  Protected health information, demand narratives, and medical
                  records are never retained or used to train public models.
                </p>
              </article>

              <article className="ownership-card-light is-firm">
                <span className="ownership-card-eyebrow">
                  Attorney Authority Lock
                </span>
                <h3>Legal judgment never leaves your firm</h3>
                <p>
                  Catena never sets demand figures, advises clients, places
                  client phone calls, or negotiates with insurance carriers.
                </p>
              </article>
            </div>

            <div className="subpage-section-spacer">
              <div className="subpage-band-head">
                <h2>Core technical and ethical controls</h2>
              </div>
              <div className="controls-grid-2">
                {BOUNDARIES.securityAndBarEthics.map((item) => (
                  <article key={item.label} className="control-card">
                    <h3>{item.label}</h3>
                    <p>{item.detail}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="subpage-section-spacer">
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
                    <span>Scoped access limited strictly to assigned files</span>
                    <span className="topic-chevron" aria-hidden="true" />
                  </summary>
                  <div className="subpage-disclosure-body">
                    <p>
                      Operators and automated workflows interact strictly with
                      matters your firm delegates. Unassigned client files and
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
                    <span>Clean revocation upon completion or cancellation</span>
                    <span className="topic-chevron" aria-hidden="true" />
                  </summary>
                  <div className="subpage-disclosure-body">
                    <p>
                      Upon final handover or cancellation notice, all records
                      and chronologies return in your firm&apos;s folder
                      structure and Catena workspace credentials revoke cleanly.
                    </p>
                  </div>
                </details>
              </div>
            </div>
          </div>
        </section>

        <section className="band-paper">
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
              <h3>Obtain current security materials and BAA summary</h3>
              <p className="subpage-card-copy">
                Reviewing partners and firm counsel can request our current BAA
                template, tenant isolation architecture sheet, and CMS workflow
                checklist directly before scheduling a live call.
              </p>
              <div className="subpage-light-cta-row">
                <TrackedLink
                  href="/conversation?intent=security"
                  className="btn-primary"
                  ctaName="sec_packet"
                  eventName="security_packet_cta_clicked"
                >
                  Request Security &amp; BAA Packet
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
