import type { Metadata } from "next";
import Link from "next/link";
import { DemandBinder } from "@/components/DemandBinder";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";
import { ScenarioBrowser } from "@/components/ScenarioBrowser";

export const metadata: Metadata = {
  title: "Records-to-Demand | Printable Operating Brief",
  description:
    "Inspect how Catena resolves billing deficiencies, maintains treatment continuity, establishes demand readiness, and prepares page-cited packages across three simulated scenarios.",
  alternates: { canonical: "/records-to-demand" },
  openGraph: {
    url: "/records-to-demand",
    title: "Records-to-Demand | Printable Operating Brief | Catena",
    description:
      "Inspect how Catena resolves billing deficiencies, maintains treatment continuity, establishes demand readiness, and prepares page-cited demand packages.",
    images: [{ url: "/catena-social.png", width: 1200, height: 630 }],
  },
};

export default function RecordsToDemandPage() {
  return (
    <>
      <RouteTelemetry route="records-to-demand" />
      <main id="main-content" tabIndex={-1}>
        <section className="hero-section hero-has-horizon">
          <div className="container">
            <div className="hero-editorial-split">
              <h1>From active treatment to a complete draft demand.</h1>
              <div className="hero-editorial-right">
                <p className="hero-subcopy">
                  Catena tracks treatment, gets missing records and itemized bills
                  corrected, and prepares the demand in your firm&apos;s format.
                  Your attorney receives the draft with a page-cited chronology,
                  reconciled medical specials, indexed exhibits, and an explicit
                  list of gaps. Your firm sets the demand amount, makes final
                  edits, and decides when to send.
                </p>
                <div className="hero-editorial-actions">
                  <a href="#rtd-demand-binder" className="btn-primary">
                    View a sample demand package
                  </a>
                  <TrackedLink
                    href="/conversation?intent=walkthrough"
                    className="text-link-quiet"
                    ctaName="brief_walkthrough"
                  >
                    Book a matter walkthrough
                  </TrackedLink>
                </div>
              </div>
            </div>

            <DemandBinder
              id="rtd-demand-binder"
              theme="light"
              showBoundaryStrip={false}
              showPrintAction
            />
          </div>
        </section>

        {/* Dark Band: Interactive 3-Scenario Matter Breakdown */}
        <section className="band-obsidian">
          <div className="container">
            <h2>
              How Catena makes sure you can rely on what you just read
            </h2>
            <p className="muted" style={{ marginTop: "1rem" }}>
              Once your attorney inspects the finished draft demand package
              above, select a delegation scenario below to trace the upstream
              billing audits and record reconciliations behind every dollar.
            </p>
            <div style={{ marginTop: "1.75rem" }}>
              <ScenarioBrowser />
            </div>
          </div>
        </section>

        {/* Governance & Authority Split */}
        <section className="band-paper">
          <div className="container">
            <h2>Delegated to Catena vs. reserved to your firm</h2>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>Pre-litigation function</th>
                  <th>Carried by Catena</th>
                  <th>Reserved to firm attorney or paralegal</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Provider retrieval &amp; status chasing</td>
                  <td>
                    Automated portal checks, follow-ups, and deficiency
                    escalations
                  </td>
                  <td>Approving unusual prepayment fees over firm threshold</td>
                </tr>
                <tr>
                  <td>Itemized billing reconciliation</td>
                  <td>Cross-checks CMS-1500 / UB-04 codes against visit notes</td>
                  <td>Final medical specials inclusion on disputed care</td>
                </tr>
                <tr>
                  <td>Client treatment continuity</td>
                  <td>Firm-branded zero-PHI SMS links to encrypted dynamic forms</td>
                  <td>All phone calls and every free-text client question</td>
                </tr>
                <tr>
                  <td>Demand package preparation</td>
                  <td>
                    Prepares complete draft demand letter (chronology, specials,
                    exhibits, gaps) in your format, or clean reconciled package
                  </td>
                  <td>
                    Legal/clinical evaluation, demand figure, final edits, and
                    decision to send
                  </td>
                </tr>
                <tr>
                  <td>Demand valuation, negotiation &amp; settlement</td>
                  <td>None (Catena stops at accepted handover)</td>
                  <td>
                    All client phone calls, medical/treatment judgment, demand
                    figure, insurer negotiation, lien resolution, and settlement
                  </td>
                </tr>
              </tbody>
            </table>

            <div
              className="no-print"
              style={{
                marginTop: "2.5rem",
                display: "flex",
                flexWrap: "wrap",
                gap: "1.25rem",
                alignItems: "center",
              }}
            >
              <Link href="/managed-pre-litigation-services" className="text-link-quiet">
                Compare managed pre-litigation services
              </Link>
              <Link href="/personal-injury-demand-preparation" className="text-link-quiet">
                Explore demand preparation services
              </Link>
              <Link href="/founding-firms" className="btn-primary">
                See Founding 5-Matter Terms
              </Link>
              <TrackedLink
                href="/conversation?intent=sample"
                className="text-link-quiet"
                ctaName="brief_sample"
              >
                Request Sample Deliverable
              </TrackedLink>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
