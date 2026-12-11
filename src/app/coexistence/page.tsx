import type { Metadata } from "next";
import Link from "next/link";
import { ClientContactFlow } from "@/components/ClientContactFlow";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";

export const metadata: Metadata = {
  title: "Works With Your CMS, Paralegals, and Retrieval Vendor",
  description:
    "Keep your case management system, your paralegals, and your retrieval vendor. Catena operates alongside your tools with zero client phone calls and clean line-item invoicing.",
  alternates: { canonical: "/coexistence" },
};

export default function CoexistencePage() {
  return (
    <>
      <RouteTelemetry route="coexistence" />
      <main id="main-content" tabIndex={-1}>
        <section className="hero-section subpage-hero">
          <div className="container subpage-hero-grid subpage-hero-grid-flow">
            <div className="hero-left">
              <p className="hero-category">
                Firm-Vendor Mode · Alongside your existing stack
              </p>
              <h1>
                Keep your CMS. Keep your paralegals. Keep your retrieval vendor.
              </h1>
              <p className="hero-subcopy">
                Catena operates alongside the tools and vendors you already use
                (Clio is first in the production connector plan, with agreed
                handoffs and portable returns across firm workflows). No one
                from Catena ever calls your clients.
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
                <div className="subpage-inline-links">
                  <TrackedLink
                    href="/records-to-demand"
                    className="text-link"
                    ctaName="coex_inspect_brief"
                    eventName="brief_inspection_clicked"
                  >
                    Inspect a simulated demand package
                  </TrackedLink>
                  <span className="link-dot" aria-hidden="true">
                    ·
                  </span>
                  <Link href="/security" className="text-link">
                    Security &amp; BAA Brief
                  </Link>
                </div>
                <p className="hero-reassurance">
                  15 minutes. Built for managing partners, head paralegals, and
                  ops advisors.
                </p>
              </div>
            </div>

            <div className="subpage-flow-frame">
              <ClientContactFlow />
            </div>
          </div>
        </section>

        <section className="band-obsidian">
          <div className="container">
            <div className="subpage-band-head is-dark">
              <h2>How Firm-Vendor Mode fits alongside every existing partner</h2>
              <p>
                Nothing has to be ripped out before File 1 moves. Catena works
                inside your current boundaries and hands back clean, portable
                files.
              </p>
            </div>

            <div className="ownership-grid-3">
              <article className="ownership-card-dark is-catena">
                <span className="ownership-card-eyebrow">Catena audits</span>
                <h3>Your retrieval vendor stays in place</h3>
                <p>
                  Catena audits what returns, flags bare balance summaries or
                  missing radiology films, and routes follow-up requirements
                  through your existing vendor relationship or authorized
                  fallback.
                </p>
              </article>

              <article className="ownership-card-dark is-firm">
                <span className="ownership-card-eyebrow">Your team owns</span>
                <h3>Your head paralegal stays in charge</h3>
                <p>
                  No portal babysitting and zero competing phone calls to
                  clients. Free-text client messages halt automation immediately
                  and land directly with your firm&apos;s staff.
                </p>
              </article>

              <article className="ownership-card-dark is-firm">
                <span className="ownership-card-eyebrow">Ethics &amp; billing</span>
                <h3>Your accounting &amp; bar rules stay clean</h3>
                <p>
                  Retrieval and copy costs pass through at cost on line-item
                  invoices aligned with ABA Formal Op. 512 and Texas Op. 706
                  ethics standards.
                </p>
              </article>
            </div>

            <div className="subpage-dark-cta-row">
              <Link href="/security" className="btn-primary">
                Read Data Handling &amp; Governance Brief
              </Link>
              <Link href="/founding-firms" className="text-link-on-dark">
                See Founding 5-Matter Offer
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
