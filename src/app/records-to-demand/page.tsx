import type { Metadata } from "next";
import Link from "next/link";
import { DemandBinder } from "@/components/DemandBinder";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";
import { SampleRequestForm } from "@/components/SampleRequestForm";
import { ScenarioBrowser } from "@/components/ScenarioBrowser";
import { COMMERCIAL } from "@/data/commercial";
import {
  MATTER_2048_AUGUST_28_BRIDGE,
  MATTER_2048_TOTALS,
} from "@/data/sample-matters";
import { CONTACT_EMAIL } from "@/lib/booking";

export const metadata: Metadata = {
  title: "Records-to-Demand | Printable Operating Brief",
  description:
    "Inspect Sample Matter #2048 (August 10 interim draft) with page-cited chronology, itemized billing audit, exhibits, and companion simulated scenarios, or request the ten-page August 28 simulated PDF.",
  alternates: { canonical: "/records-to-demand" },
  openGraph: {
    url: "/records-to-demand",
    title: "Records-to-Demand | Printable Operating Brief | Catena",
    description:
      "Inspect Matter #2048 (August 10 interim draft) and companion simulated scenarios, or request the ten-page August 28 simulated demand package.",
    images: [{ url: "/catena-social.png", width: 1200, height: 630 }],
  },
};

const OWNERSHIP_MATRIX = [
  {
    fn: "Provider retrieval & status chasing",
    catena:
      "Automated portal checks, follow-ups, bare-summary rejections, and deficiency escalations",
    firm: "Approving unusual prepayment fees over firm threshold",
  },
  {
    fn: "Itemized billing reconciliation",
    catena:
      "Cross-checks CMS-1500 / UB-04 codes against signed visit notes and flags missing-note exceptions",
    firm: "Final medical specials inclusion on disputed care",
  },
  {
    fn: "Client treatment continuity",
    catena:
      "Firm-configured zero-PHI SMS/email check-ins linking to secure dynamic forms, plus call briefs at the agreed missed-response threshold",
    firm: "All client phone calls, missed-response calls, and every free-text client reply",
  },
  {
    fn: "Demand package preparation",
    catena:
      "Prepares complete draft demand letter (chronology, specials, exhibits, gaps) in your format, or clean reconciled package",
    firm: "Legal/clinical evaluation, demand figure, statutory offer terms, final edits, and decision to send",
  },
  {
    fn: "Valuation, negotiation & settlement",
    catena: "None (Catena stops at accepted handover)",
    firm: "All client phone calls, medical/treatment judgment, demand figure, insurer negotiation, lien resolution, and settlement",
  },
] as const;

export default function RecordsToDemandPage() {
  return (
    <>
      <RouteTelemetry route="records-to-demand" />
      <main id="main-content" tabIndex={-1}>
        <section className="hero-section subpage-hero">
          <div className="container">
            <div className="subpage-hero-top no-print">
              <p className="hero-category">
                Printable operating brief · Simulated Matter #2048
              </p>
              <h1>From active treatment to a complete draft demand.</h1>
              <p className="hero-subcopy">
                Catena tracks treatment, gets missing records and itemized bills
                corrected, and prepares the demand in your firm&apos;s format.
                Your attorney receives the draft with a page-cited chronology,
                reconciled medical specials, indexed exhibits, and an explicit
                list of gaps. Your firm sets the demand amount, makes final
                edits, and decides when to send.
              </p>
              <div className="hero-cta-row">
                <a href="#rtd-demand-binder" className="btn-primary">
                  Inspect August 10 interim draft
                </a>
                <div className="hero-cta-links">
                  <TrackedLink
                    href="/conversation?intent=walkthrough"
                    className="text-link"
                    ctaName="brief_walkthrough"
                    eventName="walkthrough_cta_clicked"
                  >
                    Book a matter walkthrough
                  </TrackedLink>
                  <span className="link-dot" aria-hidden="true">
                    ·
                  </span>
                  <a href="#request-sample-pdf" className="text-link">
                    Request 10-page August 28 PDF
                  </a>
                </div>
              </div>
            </div>

            <div className="subpage-binder-wrap">
              <DemandBinder
                id="rtd-demand-binder"
                theme="light"
                showBoundaryStrip={false}
                showPrintAction
              />
            </div>
          </div>
        </section>

        {/* August 28 Closing Update Bridge & Ten-Page Simulated PDF Request */}
        <section id="request-sample-pdf" className="band-paper-alt">
          <div className="container subpage-hero-grid">
            <div>
              <p className="hero-category">
                Simulated Matter #2048 · August 28 closing update
              </p>
              <h2>{MATTER_2048_AUGUST_28_BRIDGE.headline}</h2>
              <p className="rtd-bridge-lead">
                {MATTER_2048_AUGUST_28_BRIDGE.bridgeCopy}
              </p>

              <div className="rtd-bridge-strip" aria-label="August 10 to August 28 specials reconciliation">
                <div className="rtd-bridge-cell">
                  <span>Aug 10 interim</span>
                  <strong>{MATTER_2048_TOTALS.verified}</strong>
                  <small>Ex. E pending · $220 held</small>
                </div>
                <div className="rtd-bridge-cell is-accent">
                  <span>Aug 27 ED verified</span>
                  <strong>{MATTER_2048_AUGUST_28_BRIDGE.edFinal}</strong>
                  <small>Ex. E-B1 UB-04 cleared</small>
                </div>
                <div className="rtd-bridge-cell is-verified">
                  <span>Aug 28 revised PDF</span>
                  <strong>{MATTER_2048_AUGUST_28_BRIDGE.verifiedFinal}</strong>
                  <small>#BV-07 closed Aug 20</small>
                </div>
              </div>

              <p className="rtd-bridge-detail">
                {MATTER_2048_AUGUST_28_BRIDGE.finalMathSummary}
              </p>
              <p className="rtd-bridge-detail">
                {MATTER_2048_AUGUST_28_BRIDGE.retrievalMilestone}
              </p>
              <p className="rtd-bridge-detail">
                {MATTER_2048_AUGUST_28_BRIDGE.packetDisclosure}
              </p>
            </div>

            <div className="subpage-terms-card no-print">
              <SampleRequestForm source="brief" />
            </div>

            <div className="print-only print-request-note">
              <strong>
                Request the ten-page August 28 simulated demand package (PDF)
              </strong>
              <p>
                Visit
                https://www.catenaos.com/records-to-demand#request-sample-pdf or
                email Brian McLeod ({COMMERCIAL.contractingParty}) at{" "}
                {CONTACT_EMAIL}. No meeting required.
              </p>
            </div>
          </div>
        </section>

        {/* Dark Band: Interactive Scenarios (screen-only web widget) */}
        <section className="band-obsidian no-print">
          <div className="container">
            <div className="subpage-band-head is-dark">
              <h2>How Catena makes sure you can rely on what you just read</h2>
              <p>
                Inspect the featured Matter #2048 August 10 interim
                reconciliation and companion simulated scenarios (#1982 and
                #2104) below to trace the upstream audits behind every verified
                dollar.
              </p>
            </div>
            <div className="subpage-well">
              <ScenarioBrowser />
            </div>
          </div>
        </section>

        {/* Governance & Authority Split (Indigo Catena carries vs Teal Your firm exclusively) */}
        <section className="band-paper ownership-matrix-section">
          <div className="container">
            <div className="subpage-band-head">
              <h2>Catena carries vs. your firm exclusively</h2>
              <p>
                Clear operational separation across every stage from provider
                retrieval through attorney valuation and settlement.
              </p>
            </div>

            <div className="ownership-matrix-wrap">
              <table className="ownership-matrix-table">
                <thead>
                  <tr>
                    <th>Pre-litigation function</th>
                    <th className="col-catena">Catena carries</th>
                    <th className="col-firm">Your firm exclusively</th>
                  </tr>
                </thead>
                <tbody>
                  {OWNERSHIP_MATRIX.map((row) => (
                    <tr key={row.fn}>
                      <td data-label="Function" className="matrix-fn">
                        <strong>{row.fn}</strong>
                      </td>
                      <td data-label="Catena carries" className="matrix-catena">
                        {row.catena}
                      </td>
                      <td data-label="Your firm exclusively" className="matrix-firm">
                        {row.firm}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="subpage-light-cta-row no-print">
              <Link href="/founding-firms" className="btn-primary">
                See Founding 5-Matter Terms
              </Link>
              <TrackedLink
                href="/conversation?intent=loi"
                className="text-link"
                ctaName="brief_loi"
                eventName="loi_cta_clicked"
              >
                Request 1-Page Founding LOI
              </TrackedLink>
              <a href="#request-sample-pdf" className="text-link">
                Request 10-page simulated PDF
              </a>
            </div>

            <div className="print-only print-end-contact">
              <strong>{COMMERCIAL.contractingParty}</strong> ·
              https://www.catenaos.com · {CONTACT_EMAIL} · Simulated sample
              data; no real patient or client information.
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
