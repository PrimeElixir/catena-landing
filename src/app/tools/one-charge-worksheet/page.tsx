import type { Metadata } from "next";
import Link from "next/link";
import { RouteTelemetry } from "@/components/RouteTelemetry";
import { WorksheetDownloadActions } from "@/components/WorksheetDownloadActions";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { ONE_CHARGE_WORKSHEET } from "@/lib/worksheet-telemetry";
import "./worksheet.css";

const PAGE_TITLE = "One charge, two documents: Blank 15-minute PDF worksheet";
const PAGE_DESCRIPTION =
  "Download the blank 1-page fillable PDF worksheet for plaintiff personal injury teams to compare two source lines for one charge, flag uncertain amounts, and assign follow-up. No email required.";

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

      {/* Band 1: Opening framing + immediate ungated download + static blank sheet anatomy */}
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
                Personal injury · Demand preparation worksheet
              </p>
              <h1 id="worksheet-hero-heading" className="ws-h1">
                One charge, two documents
              </h1>
              <p className="ws-lead">
                A blank 15-minute worksheet for plaintiff personal injury teams
                to compare two source lines for one charge, flag an uncertain
                amount, and agree on who follows up before counsel reviews the
                demand.
              </p>
              <p className="ws-sublead">
                Download the blank one-page PDF directly. Complete it in your
                PDF viewer or print it for desk review, and store completed
                copies inside your firm&apos;s approved system.
              </p>

              <WorksheetDownloadActions
                primaryLocation="hero_primary"
                inlineLocation="hero_inline_fallback"
              />

              <ul className="ws-specs" aria-label="Worksheet file details">
                <li>
                  <strong>PDF</strong> · 1 page ({ONE_CHARGE_WORKSHEET.sizeLabel})
                </li>
                <li>
                  <strong>{ONE_CHARGE_WORKSHEET.fieldCount}</strong> fillable
                  fields · Printable
                </li>
                <li>
                  <strong>Blank template</strong> · No email or login required
                </li>
              </ul>

              <p className="ws-no-gate-note">
                Use internal references and omit client identifiers. This page
                contains no web inputs or upload fields.
              </p>
            </div>

            <aside
              className="ws-sheet-frame"
              aria-label="Static outline of the blank one-page PDF worksheet"
            >
              <div className="ws-sheet-top">
                <span className="ws-sheet-cat">
                  Personal injury / Demand preparation
                </span>
                <span className="ws-sheet-badge">Blank 1-page PDF</span>
              </div>
              <p className="ws-sheet-title">One charge, two documents</p>
              <p className="ws-sheet-subtitle">
                Trace one entry in the expense summary. All amounts on the
                worksheet are billed charges.
              </p>

              <div className="ws-sheet-band">
                <div className="ws-sheet-band-head">
                  <span className="ws-sheet-band-label">
                    <span className="ws-sheet-num" aria-hidden="true">
                      01
                    </span>
                    Identify the two sources
                  </span>
                  <span className="ws-sheet-time">0-5 MIN</span>
                </div>
                <div className="ws-sheet-cols">
                  <div className="ws-sheet-doc">
                    <p className="ws-sheet-doc-title">Document A</p>
                    <ul className="ws-sheet-fields">
                      <li>
                        <span className="ws-sheet-box" aria-hidden="true" />
                        Biller &amp; service date
                      </li>
                      <li>
                        <span className="ws-sheet-box" aria-hidden="true" />
                        Source ref, page &amp; billed amount
                      </li>
                      <li>
                        <span className="ws-sheet-box" aria-hidden="true" />
                        Service description as written
                      </li>
                    </ul>
                  </div>
                  <div className="ws-sheet-doc">
                    <p className="ws-sheet-doc-title">Document B</p>
                    <ul className="ws-sheet-fields">
                      <li>
                        <span className="ws-sheet-box" aria-hidden="true" />
                        Biller &amp; service date
                      </li>
                      <li>
                        <span className="ws-sheet-box" aria-hidden="true" />
                        Source ref, page &amp; billed amount
                      </li>
                      <li>
                        <span className="ws-sheet-box" aria-hidden="true" />
                        Service description as written
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="ws-sheet-band">
                <div className="ws-sheet-band-head">
                  <span className="ws-sheet-band-label">
                    <span className="ws-sheet-num" aria-hidden="true">
                      02
                    </span>
                    Decide what the documents support
                  </span>
                  <span className="ws-sheet-time">5-10 MIN</span>
                </div>
                <div className="ws-sheet-single">
                  Distinct, repeated, or unresolved · Supported amount, if known
                  · Evidence for the finding or exact question still open
                </div>
              </div>

              <div className="ws-sheet-band">
                <div className="ws-sheet-band-head">
                  <span className="ws-sheet-band-label">
                    <span className="ws-sheet-num" aria-hidden="true">
                      03
                    </span>
                    Assign the follow-up
                  </span>
                  <span className="ws-sheet-time">10-15 MIN</span>
                </div>
                <div className="ws-sheet-single">
                  What can proceed &amp; attorney decision needed · Task owner ·
                  Next check date/time · Escalation update to attorney
                </div>
              </div>

              <div className="ws-sheet-foot">
                <span>Counsel decides what belongs in the demand.</span>
                <span>1 of 1</span>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Band 2: Three timed steps */}
      <section
        className="ws-steps-band"
        data-site-section="worksheet-three-steps"
        aria-labelledby="worksheet-steps-heading"
      >
        <div className="ws-container">
          <div className="ws-section-head">
            <h2 id="worksheet-steps-heading" className="ws-h2">
              How to run the 15-minute check on one charge
            </h2>
            <p className="ws-section-intro">
              Pull the two source documents behind a single expense-summary
              entry and work through the three sections in order.
            </p>
          </div>

          <div className="ws-steps-grid">
            <article className="ws-step-card">
              <div className="ws-step-meta">
                <span className="ws-step-pill">01 · 0-5 min</span>
                <span className="ws-step-fields-count">10 fields</span>
              </div>
              <h3>Compare the two source lines</h3>
              <p>
                Record Document A and Document B side by side using the exact
                wording and figures printed on each source rather than summary
                totals.
              </p>
              <ul className="ws-step-list">
                <li>Biller name and service date on each source</li>
                <li>Exact source reference, page number, and billed amount</li>
                <li>Service description exactly as written on the record</li>
              </ul>
            </article>

            <article className="ws-step-card">
              <div className="ws-step-meta">
                <span className="ws-step-pill">02 · 5-10 min</span>
                <span className="ws-step-fields-count">3 fields</span>
              </div>
              <h3>Flag what is supported or still uncertain</h3>
              <p>
                State what the second document adds and cite the specific source
                line behind the conclusion before counting the charge.
              </p>
              <ul className="ws-step-list">
                <li>Mark the entry distinct, repeated, or unresolved</li>
                <li>Record the supported billed amount, if known</li>
                <li>Write the supporting citation or exact open question</li>
              </ul>
            </article>

            <article className="ws-step-card">
              <div className="ws-step-meta">
                <span className="ws-step-pill">03 · 10-15 min</span>
                <span className="ws-step-fields-count">4 fields</span>
              </div>
              <h3>Agree on ownership and follow-up</h3>
              <p>
                Separate work that can keep moving from any open question for
                the supervising attorney, then name one owner and one check-in
                time.
              </p>
              <ul className="ws-step-list">
                <li>What can proceed and what counsel needs to decide</li>
                <li>Who accepted the follow-up task and next check date/time</li>
                <li>Who updates the attorney if no answer arrives, and when</li>
              </ul>
            </article>
          </div>

          <p className="ws-rule-bar">
            <strong>Handoff rule:</strong> The 15 minutes end at handoff. All
            amounts recorded on the worksheet are billed charges; the
            supervising attorney decides what belongs in the demand.
          </p>
        </div>
      </section>

      {/* Band 3: Privacy & firm-system boundaries + closing ungated download */}
      <section
        className="ws-boundary-band"
        data-site-section="worksheet-privacy-boundary"
        aria-labelledby="worksheet-privacy-heading"
      >
        <div className="ws-container">
          <div className="ws-boundary-grid">
            <div className="ws-privacy-card">
              <h2 id="worksheet-privacy-heading">
                Keep client information in your firm&apos;s system
              </h2>
              <ul className="ws-privacy-list">
                <li>
                  <strong>Use internal references only.</strong> Omit client
                  names, dates of birth, account numbers, and other identifying
                  details when completing the worksheet.
                </li>
                <li>
                  <strong>Save completed copies inside your firm.</strong> Fill
                  out or print the PDF locally and store completed copies in
                  your firm&apos;s approved case management or document system.
                </li>
                <li>
                  <strong>No web inputs or uploads.</strong> This page has no
                  form fields, sign-up wall, or file upload. Nothing you type
                  into the downloaded PDF is transmitted to Catena.
                </li>
              </ul>
            </div>

            <div className="ws-closing-card">
              <h2>Download the blank worksheet</h2>
              <p className="ws-closing-copy">
                Blank 1-page fillable and printable PDF (
                {ONE_CHARGE_WORKSHEET.fieldCount} fields,{" "}
                {ONE_CHARGE_WORKSHEET.sizeLabel}). Free to use across your
                pre-litigation team with no email gate.
              </p>

              <WorksheetDownloadActions
                primaryLocation="bottom_primary"
                inlineLocation="bottom_inline_fallback"
                compact
              />

              <hr className="ws-closing-divider" />
              <p className="ws-reading-label">Related Catena resources</p>
              <div className="ws-reading-links">
                <Link href="/guides/personal-injury-demand-letter-checklist">
                  Demand Letter Readiness checklist
                </Link>
                <Link href="/personal-injury-demand-preparation">
                  Personal injury demand preparation
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
