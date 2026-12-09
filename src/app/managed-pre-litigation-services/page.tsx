import type { Metadata } from "next";
import Link from "next/link";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";

const title = "Managed Pre-Litigation Services for Personal Injury Firms";
const description =
  "Compare ways to outsource pre-litigation operations and see which treatment, medical records, billing, and demand tasks Catena can carry for your PI firm.";
const path = "/managed-pre-litigation-services";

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

export default function ManagedPreLitigationPage() {
  return (
    <>
      <RouteTelemetry route="managed-pre-litigation-services" />
      <main id="main-content" tabIndex={-1}>
        <section className="hero-section">
          <div className="container" style={{ maxWidth: "52rem" }}>
            <h1>Which pre-litigation work can your firm hand off?</h1>
            <p className="hero-subcopy">Catena provides managed pre-litigation services for plaintiff personal injury firms. Assign a group of pre-suit matters and Catena follows treatment, pursues missing medical records and itemized bills, and prepares a draft demand for attorney review. Your team keeps the case and the client relationship.</p>
            <Link href="/records-to-demand#rtd-demand-binder" className="btn-primary">
              Inspect the sample demand package
            </Link>
          </div>
        </section>
        <article className="container" style={{ maxWidth: "52rem", paddingBlock: "3rem" }}>
          <section style={{ marginBottom: "2rem" }}>
            <h2>Choose the handoff that fits your backlog</h2>
            <p>If the records and bills are complete, the remaining job may be drafting. If a provider still owes records, a drafting assignment leaves someone at your firm responsible for the chase. Start with the last three files that missed a demand date. For each file, identify the next unfinished task and who has to do it.</p>
          </section>
          <section style={{ marginBottom: "2rem" }}>
            <h2>Compare three ways to get help</h2>
            <p>A records retrieval service fits when your team can review each return and manage deficiencies. A demand drafting service fits when the evidence is ready and your attorney needs a first draft. A managed pre-litigation operator fits when you want one team to follow open requests, verify what comes back, and carry the file into demand preparation. Confirm the exact scope with each provider.</p>
          </section>
          <section style={{ marginBottom: "2rem" }}>
            <h2>Ask the provider to walk one incomplete file</h2>
            <p>Give the provider a fictional matter with a balance summary, twelve billed visits, and eleven treatment notes. Ask who requests the itemized bill, who pursues the missing note, and what your paralegal sees while the file is waiting. Then ask who decides whether to proceed with the gap. A walkthrough should make each handoff visible.</p>
          </section>
          <section style={{ marginBottom: "2rem" }}>
            <h2>What your firm retains with Catena</h2>
            <p>Your staff handles client phone calls and free-text replies. Catena routes unresolved choices to your firm with the supporting records. Your attorney decides the treatment cutoff for drafting, reviews the package, sets the demand amount, and sends it.</p>
          </section>
          <p><Link href="/personal-injury-demand-preparation">See what demand preparation includes</Link></p>
          <TrackedLink href="/conversation?intent=walkthrough" className="btn-primary" ctaName="managed-pre-litigation-services-walkthrough">
            Book a matter walkthrough
          </TrackedLink>
        </article>
      </main>
    </>
  );
}
