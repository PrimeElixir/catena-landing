"use client";

import { MATTER_2048_PROOF } from "@/data/sample-matters";

interface DraftDemandLetterViewProps {
  highlightedId?: string | null;
  showPartBanner?: boolean;
  subheadingAs?: "h3" | "h4";
}

export function DraftDemandLetterView({
  highlightedId = null,
  showPartBanner = true,
  subheadingAs = "h4",
}: DraftDemandLetterViewProps) {
  const letter = MATTER_2048_PROOF.outwardLetter;
  const SubheadingTag = subheadingAs;

  return (
    <div>
      {showPartBanner && (
        <div className="part-banner part-banner-outward">
          <strong>Part I · Outward Draft for Counsel Review (Aug 10 Interim)</strong>
          <span>Detachable · Zero internal audit commentary</span>
        </div>
      )}

      <div className="letterhead-bar">
        <div>
          <strong>{letter.firmName}</strong>
          <span>{letter.firmSub}</span>
        </div>
        <div className="letterhead-meta">
          <span>{letter.matterBadge}</span>
          <strong>{letter.specialsBadge}</strong>
        </div>
      </div>

      <div className="letter-meta-box">
        <div>
          <strong>Date:</strong> {letter.dateLine} ·{" "}
          <strong>Delivery Method:</strong> {letter.deliveryMethod}
        </div>
        <div>
          <strong>TO:</strong> {letter.toLine}
        </div>
        <div>
          <strong>RE:</strong> {letter.reLine} ·{" "}
          <strong>Your Insured:</strong> {letter.insuredLine}
        </div>
        <div>
          <strong>Date of Loss:</strong> {letter.dateOfLoss} ·{" "}
          <strong>Claim No.:</strong> {letter.claimNumber} ·{" "}
          <strong>Documented Medical Expenses Enclosed:</strong>{" "}
          {letter.enclosedSpecials}
        </div>
      </div>

      <div className="proof-letter">
        <p>Dear Claims Representative:</p>
        <p>{letter.opening}</p>

        {letter.sections.map((section) => {
          const isAlderSection = section.heading.startsWith("III.");
          return (
            <p
              key={section.heading}
              id={isAlderSection ? "letter-alder-creek" : undefined}
              className={
                isAlderSection
                  ? `highlightable-row${highlightedId === "letter-alder-creek" ? " is-highlighted" : ""}`
                  : undefined
              }
            >
              <strong>{section.heading}</strong> {section.body}
            </p>
          );
        })}

        <div className="letter-section-block">
          <SubheadingTag className="letter-subheading">
            V. Summary of Documented Medical Expenses (Aug 10 Interim)
          </SubheadingTag>
          <div className="audit-table-wrap">
            <table className="audit-table letter-table">
              <thead>
                <tr>
                  <th>Medical Provider</th>
                  <th>Exhibit &amp; Document Reference</th>
                  <th>Service Dates</th>
                  <th>Claimed</th>
                </tr>
              </thead>
              <tbody>
                {letter.expenseRows.map((row) => (
                  <tr key={row.id}>
                    <td data-label="Provider">{row.provider}</td>
                    <td data-label="Exhibit">{row.exhibit}</td>
                    <td data-label="Dates">{row.dates}</td>
                    <td data-label="Claimed">{row.claimed}</td>
                  </tr>
                ))}
                <tr className="letter-total-row">
                  <td data-label="Total">
                    <strong>TOTAL DOCUMENTED (AUG 10 INTERIM)</strong>
                  </td>
                  <td data-label="Included">
                    Exhibits A-D Enclosed (Ex. E ED Pending · Visual Timeline
                    Enclosed)
                  </td>
                  <td data-label="Dates">04/09-07/28/2025</td>
                  <td data-label="Claimed">
                    <strong>{MATTER_2048_PROOF.totals.verified}</strong>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="letter-footnote">{letter.reservationFootnote}</p>
        </div>

        <div className="letter-section-block">
          <SubheadingTag className="letter-subheading">
            VI. Settlement Offer Terms (O.C.G.A. &sect; 9-11-67.1 · Draft for
            Counsel Review)
          </SubheadingTag>
          <p className="letter-intro-note">{letter.statutoryStateNote}</p>
          <div className="audit-table-wrap">
            <table className="audit-table statutory-table">
              <thead>
                <tr>
                  <th>Statutory Offer Element</th>
                  <th>
                    Term to Be Completed / Confirmed by Counsel (O.C.G.A. &sect;
                    9-11-67.1)
                  </th>
                </tr>
              </thead>
              <tbody>
                {letter.statutoryElements.map((item) => (
                  <tr key={item.element}>
                    <td>{item.element}</td>
                    <td>{item.term}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="letter-sig-row">
          <div className="letter-signature">
            <span>Respectfully submitted,</span>
            <div className="sig-line" />
            <strong>{letter.signatureName}</strong>
            <span>{letter.signatureFirm}</span>
            <span className="sig-bracket">{letter.signatureBracket}</span>
          </div>
          <div className="attorney-box attorney-box-light">
            <strong>{letter.counselReviewBox.heading}</strong>
            <span>{letter.counselReviewBox.detail}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
