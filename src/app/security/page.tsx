import type { Metadata } from "next";
import Link from "next/link";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";
import { BOUNDARIES } from "@/data/boundaries";
import { COMMERCIAL } from "@/data/commercial";

export const metadata: Metadata = {
  title: "Data Handling, Security, and Bar Governance",
  description:
    "How Catena handles client medical records, HIPAA and BAA obligations, tenant isolation, model training exclusions, and ABA Formal Op. 512 legal boundaries.",
  alternates: { canonical: "/security" },
};

export default function SecurityPage() {
  return (
    <>
      <RouteTelemetry route="security" />
      <main id="main-content" tabIndex={-1}>
        <section className="hero-section">
          <div className="container hero-left">
            <h1>Data handling, privilege boundaries, and bar governance</h1>
            <p className="hero-subcopy">
              Clear operational architecture for managing partners, firm
              counsel, and IT reviewers evaluating how Catena handles live
              matter files.
            </p>
          </div>
        </section>

        <section className="band-paper-alt">
          <div className="container">
            <h2>Three structural isolation guarantees</h2>
            <div className="security-flow-grid">
              <div className="security-stage-card">
                <span className="data-mono">01 · Isolated Tenant Storage</span>
                <h3 style={{ marginTop: "0.45rem" }}>
                  Firm records never cross tenant boundaries
                </h3>
                <p>
                  Each law firm&apos;s medical scans, correspondence, billing
                  ledgers, and operating preferences stay isolated per firm.
                </p>
              </div>
              <div className="security-stage-card">
                <span className="data-mono">02 · Zero Model Training</span>
                <h3 style={{ marginTop: "0.45rem" }}>
                  No public AI training on client files
                </h3>
                <p>
                  Protected health information, demand narratives, and medical
                  records are never retained or used to train public models.
                </p>
              </div>
              <div className="security-stage-card">
                <span className="data-mono">03 · Attorney Authority Lock</span>
                <h3 style={{ marginTop: "0.45rem" }}>
                  Legal judgment never leaves your firm
                </h3>
                <p>
                  Catena never sets demand figures, advises clients, places
                  client phone calls, or negotiates with insurance carriers.
                </p>
              </div>
            </div>

            <h2 style={{ marginTop: "3.5rem" }}>
              Engagement controls and CMS workflows, in plain language
            </h2>
            <div className="two-col-rule-list">
              <div className="rule-row">
                <h3>How file one moves before live admission</h3>
                <p>
                  {COMMERCIAL.fileOneHandoffNote} Clio is first in the
                  production connector plan; broader CMS workflows (Filevine,
                  SmartAdvocate, Litify, CasePeer, Neos, or firm shared folders)
                  operate through agreed intake handoffs and portable returns
                  without claiming live native integration on every system today.
                </p>
              </div>
              <div className="rule-row">
                <h3>Scoped access limited to assigned files</h3>
                <p>
                  Operators and automated workflows interact strictly with
                  matters your firm delegates. Unassigned client files and
                  firm-wide accounting remain outside scope. Before live work,{" "}
                  {COMMERCIAL.contractingParty} and your firm execute the MSA,
                  HIPAA BAA, and Firm Policy Card and agree on a start window in
                  writing.
                </p>
              </div>
              <div className="rule-row">
                <h3>Direct audit trail on every return</h3>
                <p>
                  Every retrieved bill line, clinical citation, and Morning
                  Glance approval carries a timestamp and responsible firm
                  reviewer name so your partner can verify origin quickly.
                </p>
              </div>
              <div className="rule-row">
                <h3>Clean revocation upon completion or cancellation</h3>
                <p>
                  Upon final handover or cancellation notice, all records and
                  chronologies return in your firm&apos;s folder structure and
                  Catena workspace credentials revoke cleanly.
                </p>
              </div>
            </div>

            <h2 style={{ marginTop: "3.5rem" }}>
              Core technical and ethical controls
            </h2>
            <div className="two-col-rule-list">
              {BOUNDARIES.securityAndBarEthics.map((item) => (
                <div key={item.label} className="rule-row">
                  <h3>{item.label}</h3>
                  <p>{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="band-paper">
          <div className="container split-grid">
            <div>
              <h2>Attorney-only legal judgment boundary</h2>
              <p style={{ marginTop: "1.15rem" }}>
                Catena&apos;s AI agents and operators never provide legal
                advice, make case-acceptance decisions, waive rights, set demand
                figures, or negotiate with insurers. Every demand package,
                chronology, and specials ledger arrives staged with verified
                page citations for licensed attorney review.
              </p>
            </div>
            <div className="panel-surface">
              <h3>Obtain current security materials and BAA summary</h3>
              <p className="muted" style={{ marginTop: "0.75rem" }}>
                Reviewing partners and firm counsel can request our current BAA
                template, tenant isolation architecture sheet, and CMS workflow
                checklist directly before scheduling a live call.
              </p>
              <div
                style={{
                  marginTop: "1.5rem",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "1.25rem",
                  alignItems: "center",
                }}
              >
                <TrackedLink
                  href="/conversation?intent=security"
                  className="btn-primary"
                  ctaName="sec_packet"
                  eventName="security_packet_cta_clicked"
                >
                  Request Security &amp; BAA Packet
                </TrackedLink>
                <Link href="/privacy" className="text-link-quiet">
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
