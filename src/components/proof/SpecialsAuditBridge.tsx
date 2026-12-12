"use client";

import { Fragment } from "react";
import { MATTER_2048_PROOF } from "@/data/sample-matters";

interface SpecialsAuditBridgeProps {
  highlightedId?: string | null;
  showPartBanner?: boolean;
}

function StatusGlyph({ tone }: { tone: "ok" | "corrected" | "gap" }) {
  if (tone === "gap") {
    return <span className="status-tri status-coral" aria-hidden="true" />;
  }
  return (
    <span
      className={`status-dot ${tone === "corrected" ? "status-corrected" : "status-ok"}`}
      aria-hidden="true"
    />
  );
}

export function SpecialsAuditBridge({
  highlightedId = null,
  showPartBanner = true,
}: SpecialsAuditBridgeProps) {
  return (
    <div>
      {showPartBanner && (
        <div className="part-banner part-banner-internal">
          <strong>Part II · Internal audit notes · not for sending</strong>
          <span>Aug 10 Interim Snapshot</span>
        </div>
      )}

      <div
        className="audit-bridge-box"
        aria-label="Specials Audit Bridge from Raw Received to Aug 10 Verified"
      >
        <div className="audit-bridge-head">
          <strong>Specials Audit Bridge · Aug 10 Interim</strong>
          <span>ED retrieval open (+$3,420 in Aug 28 PDF)</span>
        </div>
        <div className="audit-bridge-grid">
          {MATTER_2048_PROOF.bridgeSteps.map((step, index) => (
            <Fragment key={step.label}>
              {index > 0 && (
                <div className="bridge-arrow" aria-hidden="true">
                  &rarr;
                </div>
              )}
              <div
                className={[
                  "bridge-step",
                  step.tone === "coral" ? "bridge-step-coral" : "",
                  step.tone === "teal" ? "bridge-step-teal" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <span className="bridge-label">{step.label}</span>
                <strong>{step.amount}</strong>
                <span className="bridge-sub">{step.sub}</span>
              </div>
            </Fragment>
          ))}
        </div>
      </div>

      <div className="matrix-section-head">
        <strong>5-Provider Readiness Matrix (Ex. A-E · Aug 10 Interim)</strong>
        <span>4 verified · 1 retrieval open</span>
      </div>

      <div className="audit-table-wrap">
        <table className="audit-table readiness-table">
          <thead>
            <tr>
              <th>Provider &amp; Exhibit</th>
              <th>HIPAA</th>
              <th>Clinical Notes</th>
              <th>Itemized Bill</th>
              <th>Status</th>
              <th>Aug 10 $</th>
            </tr>
          </thead>
          <tbody>
            {MATTER_2048_PROOF.readinessMatrix.map((row) => (
              <tr
                key={row.id}
                id={row.id === "ex-b-b1" ? "ex-b-b1" : undefined}
                className={[
                  "highlightable-row",
                  highlightedId === row.id ? "is-highlighted" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <td data-label="Provider">{row.provider}</td>
                <td data-label="HIPAA">
                  <StatusGlyph tone={row.hipaaTone} />
                  {row.hipaa}
                </td>
                <td data-label="Notes">
                  <StatusGlyph tone={row.notesTone} />
                  {row.notes}
                </td>
                <td data-label="Bill">
                  <StatusGlyph tone={row.billTone} />
                  {row.bill}
                </td>
                <td
                  data-label="Status"
                  className={
                    row.statusAccent === "coral"
                      ? "cell-coral"
                      : row.statusAccent === "indigo"
                        ? "cell-indigo"
                        : undefined
                  }
                >
                  {row.status}
                </td>
                <td data-label="Aug 10 $">
                  <strong>{row.amount}</strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="matrix-legend">
        <span>
          <span className="status-dot status-ok" aria-hidden="true" />
          Verified Match
        </span>
        <span>
          <span className="status-dot status-corrected" aria-hidden="true" />
          Corrected / In Progress (#BS-401 to Ex. B-B1; ED Re-Auth)
        </span>
        <span>
          <span className="status-tri status-coral" aria-hidden="true" />
          Excluded / Held Under Policy (-$75; -$220)
        </span>
      </div>

      <div
        className="facsimile-split"
        aria-label="Provider facsimile versus Catena audit clearance for Alder Creek Orthopedics"
      >
        <div
          id="ex-b-rej"
          className={[
            "facsimile-panel highlightable-row",
            highlightedId === "ex-b-rej" ? "is-highlighted" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <span className="facsimile-kicker">
            Provider facsimile · Ex. B-REJ (08/02)
          </span>
          <div className="facsimile-doc">
            <strong>Alder Creek Orthopedics · #BS-401</strong>
            <p>Orthopedic Services Balance Due: $4,200.00</p>
            <p className="facsimile-flag">
              [ No CPT codes · No dates of service · Rejected 08/04 ]
            </p>
          </div>
        </div>
        <div className="facsimile-panel facsimile-panel-verified">
          <span className="facsimile-kicker">
            Catena audit clearance · Ex. B-B1 (08/07)
          </span>
          <div className="facsimile-doc">
            <strong>14-Line Consolidated Billing Extract</strong>
            <p>
              04/12 Eval &amp; X-Rays ($995) · 06/12 Facet Inj.
              64493/+64494/J3301 ($1,315) · Follow-ups &amp; L0625 ($1,890).
            </p>
            <p className="facsimile-ok">
              14 of 14 lines matched to Ex. B-N1-N12 · $4,200.00 verified
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
