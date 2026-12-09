import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RouteTelemetry } from "@/components/RouteTelemetry";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catena and Outsourced Intake Models | Counsel Review Draft",
  robots: { index: false, follow: false },
};

export default function VsFinchPage() {
  if (
    process.env.VERCEL_ENV === "production" &&
    process.env.ENABLE_COUNSEL_DRAFTS !== "true"
  ) {
    notFound();
  }

  return (
    <>
      <RouteTelemetry route="vs-finch" />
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
              Pre-lit capacity without putting third-party callers on your
              client lines or replacing your CMS
            </h1>
            <p className="hero-subcopy">
              No one from Catena ever calls your clients, and your firm never
              adopts a new case management platform to get five backlogged files
              moving.
            </p>
            <div className="hero-cta-group">
              <Link href="/coexistence" className="btn-primary">
                Read how Catena works alongside your stack
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
