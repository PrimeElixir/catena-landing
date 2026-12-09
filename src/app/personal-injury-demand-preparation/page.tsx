import type { Metadata } from "next";
import Link from "next/link";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";

const title = "Personal Injury Demand Preparation Services for Law Firms";
const description =
  "See what Catena delivers for attorney review: a draft demand letter, page-cited chronology, reconciled specials, exhibits, and a list of open evidence gaps.";
const path = "/personal-injury-demand-preparation";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: {
    title,
    description,
    url: path,
    images: [{ url: "/catena-social.png", width: 1200, height: 630 }],
  },
};

export default function DemandPreparationPage() {
  return (
    <>
      <RouteTelemetry route="personal-injury-demand-preparation" />
      <main id="main-content" tabIndex={-1}>
        <section className="hero-section">
          <div className="container" style={{ maxWidth: "52rem" }}>
            <h1>Personal injury demand preparation for plaintiff law firms</h1>
            <p className="hero-subcopy">Catena prepares a demand package in your firm’s format as part of its managed pre-litigation service. The work starts while records and bills are still coming in. Your attorney receives a draft, the evidence behind it, and a short list of decisions that need legal judgment.</p>
            <Link href="/records-to-demand#rtd-demand-binder" className="btn-primary">
              Inspect the sample demand package
            </Link>
          </div>
        </section>
        <article className="container" style={{ maxWidth: "52rem", paddingBlock: "3rem" }}>
          <section style={{ marginBottom: "2rem" }}>
            <h2>What arrives on your attorney’s desk</h2>
            <p>The package includes a draft demand letter, a chronology with source-page references, a visual treatment timeline, reconciled medical specials, an exhibit index, and an explicit gaps list. If your firm drafts in its own system, it can use the reconciled evidence packet.</p>
          </section>
          <section style={{ marginBottom: "2rem" }}>
            <h2>What happens when the numbers disagree</h2>
            <p>In Catena’s simulated example, a provider bills twelve physical therapy visits. The chart supports eleven. The package separates the verified amount from the outstanding visit and points the reviewer to the underlying evidence. The attorney can see exactly what remains unresolved before deciding how to use the draft.</p>
          </section>
          <section style={{ marginBottom: "2rem" }}>
            <h2>When to assign a matter</h2>
            <p>A file can enter the service while a provider request is outstanding or treatment is still being tracked. Identify the provider, expected date range, records received, and outstanding bills. Catena follows up on missing material and flags new treatment that changes readiness.</p>
          </section>
          <section style={{ marginBottom: "2rem" }}>
            <h2>Who approves the demand?</h2>
            <p>Your attorney chooses the demand figure, edits the letter, decides when to send it, and handles negotiation. During a walkthrough, pick a line in the simulated specials ledger and trace it back to the source. Then inspect how an unresolved item appears in the handoff.</p>
          </section>
          <p><Link href="/managed-pre-litigation-services">Compare pre-litigation outsourcing options</Link></p>
          <TrackedLink href="/conversation?intent=walkthrough" className="btn-primary" ctaName="personal-injury-demand-preparation-walkthrough">
            Book a matter walkthrough
          </TrackedLink>
        </article>
      </main>
    </>
  );
}
