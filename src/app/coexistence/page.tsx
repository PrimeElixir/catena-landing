import type { Metadata } from "next";
import Link from "next/link";
import { ClientContactFlow } from "@/components/ClientContactFlow";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";

export const metadata: Metadata = {
  title: "Works With Your CMS, Paralegals, and Retrieval Vendor",
  description:
    "Keep your case management system, your paralegals, and optionally your retrieval vendor. Catena handles retrieval directly or in optional Firm-Vendor Mode with zero client phone calls.",
  alternates: { canonical: "/coexistence" },
};

const STACK_LAYERS = [
  {
    eyebrow: "Case Management System · No migration",
    title: "Your existing CMS stays in place",
    detail:
      "Works alongside Clio, Filevine, Litify, SmartAdvocate, CASEpeer, Neos, or shared folders through agreed intake handoffs, status updates, and portable folder returns. Direct connectors are scoped with founding firms before go-live.",
    tone: "firm" as const,
  },
  {
    eyebrow: "Retrieval · Direct or optional Firm-Vendor Mode",
    title: "End-to-end retrieval, or keep your vendor",
    detail:
      "Catena handles provider retrieval end-to-end by default. If you prefer to keep your current retrieval vendor, optional Firm-Vendor Mode audits what returns, flags bare balance summaries or missing films, and routes follow-ups through your vendor or authorized fallback.",
    tone: "catena" as const,
  },
  {
    eyebrow: "Paralegals & Accounting · Clean boundaries",
    title: "Your head paralegal and billing stay clean",
    detail:
      "No extra portal babysitting and zero competing phone calls to clients. Provider copy fees pass through at cost on line-item invoices, and Catena charges flat service fees with no share of legal fees.",
    tone: "firm" as const,
  },
] as const;

export default function CoexistencePage() {
  return (
    <>
      <RouteTelemetry route="coexistence" />
      <main id="main-content" tabIndex={-1}>
        {/* Band 1: Stack Coexistence & Optional Firm-Vendor Mode */}
        <section className="hero-section subpage-hero">
          <div className="container subpage-hero-grid">
            <div className="hero-left">
              <p className="hero-category">
                Coexistence · Direct retrieval or optional Firm-Vendor Mode
              </p>
              <h1>
                Keep your CMS. Keep your paralegals. Keep your retrieval vendor.
              </h1>
              <p className="hero-subcopy">
                Catena operates alongside the tools and team you already have
                with zero system migration. Catena can run provider retrieval
                end-to-end by default, or work in optional Firm-Vendor Mode
                alongside your existing retrieval vendor.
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

            <div
              className="stack-map-card"
              aria-label="How Catena fits alongside your existing stack"
            >
              <div className="stack-map-head">
                <h2>How Catena fits alongside your stack</h2>
                <span>Nothing ripped out before File 1</span>
              </div>
              <div className="stack-map-list">
                {STACK_LAYERS.map((layer) => (
                  <div
                    key={layer.title}
                    className={`stack-map-row is-${layer.tone}`}
                  >
                    <span className="stack-map-eyebrow">{layer.eyebrow}</span>
                    <h3>{layer.title}</h3>
                    <p>{layer.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Band 2: Dedicated Client Relationship & Check-In Walkthrough */}
        <section className="band-paper-alt">
          <div className="container">
            <div className="subpage-band-head">
              <p className="hero-category">
                Client relationships · 0 calls placed by Catena
              </p>
              <h2>Your paralegals keep every client relationship.</h2>
              <p>
                No one from Catena ever calls your clients. Catena sends written
                SMS/email check-ins under your firm&apos;s name (with no medical
                or provider details in the message) linking to a secure
                attendance form, and pauses immediately for your staff whenever
                a client asks a question or misses a check-in.
              </p>
            </div>

            <div className="subpage-well coex-phone-well">
              <ClientContactFlow />
            </div>
          </div>
        </section>

        {/* Band 3: Navy Closing Band */}
        <section className="band-obsidian">
          <div className="container">
            <div className="subpage-band-head is-dark">
              <h2>Review governance or start with five matters</h2>
              <p>
                Every founding engagement starts with an agreed File 1 handoff
                workflow, executed MSA and HIPAA BAA, and a signed Firm Policy
                Card before any live file moves.
              </p>
            </div>

            <div className="subpage-dark-cta-row">
              <Link href="/security" className="btn-primary">
                Read Data Handling &amp; Governance Brief
              </Link>
              <Link href="/founding-firms" className="text-link-on-dark">
                See Founding 5-Matter Offer
              </Link>
              <Link href="/records-to-demand" className="text-link-on-dark">
                Inspect a simulated demand package
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
