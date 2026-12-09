import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RouteTelemetry } from "@/components/RouteTelemetry";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catena and Standalone Demand Tools | Counsel Review Draft",
  robots: { index: false, follow: false },
};

export default function VsEvenUpPage() {
  if (
    process.env.VERCEL_ENV === "production" &&
    process.env.ENABLE_COUNSEL_DRAFTS !== "true"
  ) {
    notFound();
  }

  return (
    <>
      <RouteTelemetry route="vs-evenup" />
      <div className="draft-notice">
        <div
          className="container"
          style={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "0.5rem",
          }}
        >
          <span>
            Counsel-gated draft (<span className="data-mono">noindex</span>).
            Hold from paid search until outside counsel verifies competitor
            citations.
          </span>
        </div>
      </div>

      <main id="main-content" tabIndex={-1}>
        <section className="hero-section">
          <div className="container hero-left">
            <h1>
              Already paying $500 to $800 for standalone demands while your
              staff still chases records?
            </h1>
            <p className="hero-subcopy">
              At a $1,000 fixed base fee, full pre-litigation treatment
              follow-through, itemized bill verification, and demand staging
              costs $200 to $500 incremental per matter.
            </p>
            <div className="hero-cta-group">
              <Link href="/founding-firms" className="btn-primary">
                See Founding Cohort 1 Terms
              </Link>
            </div>
          </div>
        </section>

        <section className="band-paper-alt">
          <div className="container">
            <h2>Where the operating gap happens</h2>
            <p style={{ marginTop: "1rem" }}>
              Prompt-based demand tools generate drafts from whatever messy
              files you already collected. Catena owns the upstream verification
              loop before the demand is written, rejecting bare balance summaries
              and surfacing missing radiology notes inside your Morning Glance.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
