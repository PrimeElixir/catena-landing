import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import worksheetSheetPreview from "@/assets/worksheets/Catena_One_Charge_Worksheet_r2.png";
import { RouteTelemetry } from "@/components/RouteTelemetry";
import { WorksheetDownloadActions } from "@/components/WorksheetDownloadActions";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { ONE_CHARGE_WORKSHEET } from "@/lib/worksheet-telemetry";
import "./worksheet.css";

const PAGE_TITLE = "One charge, two documents: Blank 15-minute PDF worksheet";
const PAGE_DESCRIPTION =
  "Does the second bill add a charge or repeat one? Download Catena's blank 1-page fillable PDF worksheet for plaintiff personal injury teams. No email required.";

export const metadata: Metadata = buildPageMetadata({
  path: ONE_CHARGE_WORKSHEET.path,
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  ogTitle: "One charge, two documents | Catena",
  ogDescription: PAGE_DESCRIPTION,
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: "/" },
  { name: "One charge, two documents", path: ONE_CHARGE_WORKSHEET.path },
]);

const WORKSHEET_TELEMETRY_META = {
  worksheetId: ONE_CHARGE_WORKSHEET.id,
  worksheetVersion: ONE_CHARGE_WORKSHEET.version,
} as const;

export default function OneChargeWorksheetPage() {
  return (
    <main id="main-content" tabIndex={-1} data-site-main className="ws-page">
      <RouteTelemetry route="tool-one-charge-worksheet" worksheetMeta={WORKSHEET_TELEMETRY_META} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Band 1: Opening framing, immediate ungated download, and actual blank sheet */}
      <section
        className="ws-hero"
        data-site-section="worksheet-hero"
        aria-labelledby="worksheet-hero-heading"
      >
        <div className="ws-container">
          <nav className="ws-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">One charge, two documents</span>
          </nav>

          <div className="ws-hero-grid">
            <div>
              <p className="ws-kicker">
                Personal injury · 15-minute worksheet
              </p>
              <h1 id="worksheet-hero-heading" className="ws-h1">
                One charge, two documents
              </h1>
              <p className="ws-question">
                Does the second bill add a charge or repeat one?
              </p>
              <p className="ws-lead">
                Trace one entry in the expense summary across two source
                documents, record what the documents support, and agree on who
                follows up before counsel reviews the demand.
              </p>

              <WorksheetDownloadActions
                primaryLocation="hero_primary"
                inlineLocation="hero_inline_fallback"
              />

              <dl className="ws-facts">
                <div className="ws-fact-row">
                  <dt>Format</dt>
                  <dd>
                    Blank 1-page PDF ({ONE_CHARGE_WORKSHEET.sizeLabel}) ·{" "}
                    {ONE_CHARGE_WORKSHEET.fieldCount} fillable fields · Fill
                    electronically or print · No email or sign-up required.
                  </dd>
                </div>
                <div className="ws-fact-row">
                  <dt>Privacy</dt>
                  <dd>
                    Use internal references only and omit client identifiers.
                    Keep completed copies in your firm&apos;s approved system.
                  </dd>
                </div>
              </dl>
            </div>

            <figure className="ws-sheet-figure">
              <div className="ws-sheet-mat">
                <Image
                  src={worksheetSheetPreview}
                  alt="Blank one-page Catena worksheet titled One charge, two documents with aligned Document A and Document B comparison rows, support decision fields, and follow-up handoff fields"
                  className="ws-sheet-image"
                  sizes="(max-width: 960px) 100vw, 560px"
                  quality={92}
                  priority
                />
              </div>
              <figcaption className="ws-sheet-caption">
                Actual blank 1-page PDF · Compare Document A and Document B on
                one set of labels, document support, and assign follow-up.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Band 2: Concise 15-minute sequence, firm handling, and closing download */}
      <section
        className="ws-guidance-band"
        data-site-section="worksheet-guidance"
        aria-labelledby="worksheet-guidance-heading"
      >
        <div className="ws-container">
          <div className="ws-guidance-grid">
            <div>
              <h2 id="worksheet-guidance-heading" className="ws-h2">
                Three parts, 15 minutes
              </h2>
              <ol className="ws-timeline">
                <li>
                  <span className="ws-time-label">0-5 min</span>
                  <p className="ws-step-copy">
                    <strong>Compare the two sources.</strong> Record Biller,
                    Service date, Source and page, Billed amount, and exact
                    printed Service description for Document A and Document B
                    side by side.
                  </p>
                </li>
                <li>
                  <span className="ws-time-label">5-10 min</span>
                  <p className="ws-step-copy">
                    <strong>Decide what the documents support.</strong> Mark the
                    entry as a distinct service, repeated charge, or unresolved,
                    note any supported billed amount, and cite the source line
                    or exact open question.
                  </p>
                </li>
                <li>
                  <span className="ws-time-label">10-15 min</span>
                  <p className="ws-step-copy">
                    <strong>Assign the follow-up.</strong> Separate what can
                    proceed from what the supervising attorney needs to decide,
                    name who accepted the task with the next check date and
                    time, and set who updates counsel if no answer arrives.
                  </p>
                </li>
              </ol>
              <p className="ws-handoff-note">
                Record billed charges throughout. The supervising attorney
                decides what belongs in the demand.
              </p>
            </div>

            <aside className="ws-aside-block" aria-label="Download and firm handling">
              <h2 className="ws-h2">Use in your firm&apos;s system</h2>
              <p className="ws-aside-copy">
                Download or open the blank one-page PDF ({ONE_CHARGE_WORKSHEET.sizeLabel}
                , {ONE_CHARGE_WORKSHEET.fieldCount} fillable fields), complete
                it locally with internal references only, and save completed
                copies inside your firm&apos;s approved case system.
              </p>

              <WorksheetDownloadActions
                primaryLocation="bottom_primary"
                inlineLocation="bottom_inline_fallback"
                compact
              />

              <hr className="ws-aside-divider" />
              <p className="ws-reading-label">Related on Catena</p>
              <div className="ws-reading-links">
                <Link href="/guides/personal-injury-demand-letter-checklist">
                  Demand Letter Readiness checklist
                </Link>
                <Link href="/personal-injury-demand-preparation">
                  Personal injury demand preparation
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}
