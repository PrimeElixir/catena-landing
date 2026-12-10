import type { Metadata } from "next";
import Link from "next/link";
import { ClientContactFlow } from "@/components/ClientContactFlow";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";

export const metadata: Metadata = {
  title: "Works With Your CMS, Paralegals, and Retrieval Vendor",
  description:
    "Keep your case management system, your paralegals, and your retrieval vendor. Catena operates behind the scenes with zero client phone calls and clean line-item invoicing.",
  alternates: { canonical: "/coexistence" },
};

export default function CoexistencePage() {
  return (
    <>
      <RouteTelemetry route="coexistence" />
      <main id="main-content" tabIndex={-1}>
        <section className="hero-section">
          <div
            className="container split-grid"
            style={{ alignItems: "center" }}
          >
            <div className="hero-left">
              <h1>
                Keep your CMS. Keep your paralegals. Keep your retrieval vendor.
              </h1>
              <p className="hero-subcopy">
                Catena operates alongside your existing stack in Firm-Vendor
                Mode (Clio is first in the production connector plan, with
                agreed handoffs and portable returns across firm workflows).
                No one from Catena ever calls your clients: firm-configured
                zero-PHI SMS/email check-ins link to encrypted forms, free-text
                replies go to firm staff, and at the missed-response threshold
                Catena prepares a call brief while your firm makes the call.
              </p>
              <div className="hero-cta-group">
                <TrackedLink
                  href="/conversation?intent=walkthrough"
                  className="btn-primary"
                  ctaName="coex_walkthrough"
                  eventName="walkthrough_cta_clicked"
                >
                  Book a matter walkthrough
                </TrackedLink>
                <span className="cta-friction-note">
                  15 minutes. Built for managing partners, head paralegals, and
                  ops advisors.
                </span>
                <TrackedLink
                  href="/records-to-demand"
                  className="text-link-quiet"
                  ctaName="coex_inspect_brief"
                  eventName="brief_inspection_clicked"
                >
                  Inspect a simulated demand package
                </TrackedLink>
              </div>
            </div>

            <ClientContactFlow />
          </div>
        </section>

        <section className="band-obsidian">
          <div className="container">
            <h2>How Firm-Vendor Mode fits alongside every existing partner</h2>
            <div
              className="three-col-ledger"
              style={{
                borderTopColor: "var(--border-obsidian)",
                borderBottomColor: "var(--border-obsidian)",
              }}
            >
              <div
                className="three-col-cell"
                style={{ borderRightColor: "var(--border-obsidian)" }}
              >
                <h3>Your retrieval vendor stays in place</h3>
                <p className="muted">
                  Catena audits what returns, flags bare balance summaries or
                  missing radiology films, and routes follow-up requirements
                  through your existing vendor relationship or authorized
                  fallback.
                </p>
              </div>
              <div
                className="three-col-cell"
                style={{ borderRightColor: "var(--border-obsidian)" }}
              >
                <h3>Your head paralegal stays in charge</h3>
                <p className="muted">
                  No portal babysitting and zero competing phone calls to
                  clients. Free-text client messages halt automation immediately
                  and land directly with your firm&apos;s staff.
                </p>
              </div>
              <div className="three-col-cell">
                <h3>Your accounting &amp; bar rules stay clean</h3>
                <p className="muted">
                  Retrieval and copy costs pass through at cost on line-item
                  invoices aligned with ABA Formal Op. 512 and Texas Op. 706
                  ethics standards.
                </p>
              </div>
            </div>

            <div
              style={{
                marginTop: "2.5rem",
                display: "flex",
                flexWrap: "wrap",
                gap: "1.25rem",
                alignItems: "center",
              }}
            >
              <Link href="/security" className="btn-secondary">
                Read Data Handling &amp; Governance Brief
              </Link>
              <Link href="/founding-firms" className="text-link-quiet">
                See Founding 5-Matter Offer
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
