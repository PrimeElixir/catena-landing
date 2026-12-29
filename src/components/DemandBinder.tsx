"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BriarwoodPtStrip } from "@/components/proof/BriarwoodPtStrip";
import { DraftDemandLetterView } from "@/components/proof/DraftDemandLetterView";
import { ScopeBoundariesView } from "@/components/proof/ScopeBoundariesView";
import { SpecialsAuditBridge } from "@/components/proof/SpecialsAuditBridge";
import { TreatmentTimelineChart } from "@/components/proof/TreatmentTimelineChart";
import { COMMERCIAL } from "@/data/commercial";
import {
  MATTER_2048_BINDER,
  MATTER_2048_CLAIM_TRACES,
  MATTER_2048_PROOF,
  SAMPLE_TAG,
  type ClaimTraceEntry,
  type ClaimTraceJump,
} from "@/data/sample-matters";
import { CONTACT_EMAIL } from "@/lib/booking";
import { trackSiteEvent } from "@/lib/posthog";

type BinderTab = "letter" | "chronology" | "specials" | "exhibits" | "scope";
type TimelineMode = "attorney" | "exhibit";

const TABS: ReadonlyArray<{ id: BinderTab; label: string }> = [
  { id: "letter", label: "Letter" },
  { id: "chronology", label: "Chronology" },
  { id: "specials", label: "Specials" },
  { id: "exhibits", label: "Gaps" },
  { id: "scope", label: "Scope" },
];

export function InspectInterimDraftLink({
  className = "btn-primary",
  children = "Inspect August 10 interim draft",
}: {
  className?: string;
  children?: string;
}) {
  return (
    <a
      href="#rtd-demand-binder"
      className={className}
      onClick={(event) => {
        event.preventDefault();
        window.dispatchEvent(new CustomEvent("catena:open-interim-draft"));
      }}
    >
      {children}
    </a>
  );
}

export function DemandBinder({
  id,
  theme = "dark",
  showBoundaryStrip = true,
  showPrintAction = false,
  showPriceLabel = false,
}: {
  id?: string;
  theme?: "dark" | "light";
  showBoundaryStrip?: boolean;
  showPrintAction?: boolean;
  showPriceLabel?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<BinderTab>("letter");
  const [timelineMode, setTimelineMode] = useState<TimelineMode>("attorney");
  const [selectedClaimId, setSelectedClaimId] =
    useState<ClaimTraceEntry["id"]>("briarwood-pt");
  const [highlightedTargetId, setHighlightedTargetId] = useState<string | null>(
    null,
  );
  const [returnContext, setReturnContext] = useState<{
    claimId: ClaimTraceEntry["id"];
    contextLabel: string;
  } | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const letterTabRef = useRef<HTMLButtonElement | null>(null);
  const traceSectionRef = useRef<HTMLDivElement | null>(null);
  const claimButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const openLetterAndScroll = useCallback(() => {
    setActiveTab("letter");
    setHighlightedTargetId(null);
    setReturnContext(null);
    trackSiteEvent("binder_tab_selected", {
      tab: "letter",
      source: "inspect_interim_draft_cta",
    });
    if (window.location.hash !== "#rtd-demand-binder") {
      window.history.replaceState(null, "", "#rtd-demand-binder");
    }
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const targetEl = wrapperRef.current;
        if (targetEl) {
          const reduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
          ).matches;
          targetEl.scrollIntoView({
            behavior: reduced ? "auto" : "smooth",
            block: "start",
          });
        }
        letterTabRef.current?.focus({ preventScroll: true });
      });
    });
  }, []);

  useEffect(() => {
    const onInspectDraft = () => openLetterAndScroll();
    const onHashChange = () => {
      if (
        window.location.hash === "#rtd-demand-binder" ||
        window.location.hash === "#rtd-full-outward-draft"
      ) {
        setActiveTab("letter");
        setHighlightedTargetId(null);
        setReturnContext(null);
      }
    };
    window.addEventListener("catena:open-interim-draft", onInspectDraft);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      window.removeEventListener("catena:open-interim-draft", onInspectDraft);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [openLetterAndScroll]);

  const selectedTrace =
    MATTER_2048_CLAIM_TRACES.find((t) => t.id === selectedClaimId) ??
    MATTER_2048_CLAIM_TRACES[0];

  const handleJumpToSource = (jump: ClaimTraceJump) => {
    setReturnContext({
      claimId: selectedTrace.id,
      contextLabel: jump.contextLabel,
    });
    setActiveTab(jump.tab);
    setHighlightedTargetId(jump.targetId);
    trackSiteEvent("binder_tab_selected", {
      tab: jump.tab,
      source: "claim_trace_jump",
      claim_id: selectedTrace.id,
    });
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(jump.targetId);
        if (el) {
          const reduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
          ).matches;
          el.scrollIntoView({
            behavior: reduced ? "auto" : "smooth",
            block: "center",
          });
        }
      });
    });
  };

  const handleReturnToClaim = () => {
    const claimId = returnContext?.claimId ?? selectedClaimId;
    setSelectedClaimId(claimId);
    setActiveTab("letter");
    setHighlightedTargetId(null);
    setReturnContext(null);
    window.requestAnimationFrame(() => {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      traceSectionRef.current?.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "start",
      });
      claimButtonRefs.current[claimId]?.focus({ preventScroll: true });
    });
  };

  const visibleChron =
    timelineMode === "exhibit"
      ? MATTER_2048_PROOF.drawerChronology.filter((c) => !c.internalOnly)
      : MATTER_2048_PROOF.drawerChronology;

  const metaColor =
    theme === "dark"
      ? "var(--status-verified-on-dark)"
      : "var(--status-verified)";

  const pkg = COMMERCIAL.demandPackageDeliverable;
  const briarwoodLine = MATTER_2048_BINDER.lineItems.find(
    (l) => l.id === "briarwood-pt",
  );

  return (
    <div
      ref={wrapperRef}
      id={id}
      className={`binder-wrapper ${theme === "light" ? "is-light" : ""}`}
    >
      <div className="binder-screen-only">
        <div className="binder-controls">
          <div
            className="segmented-control"
            role="tablist"
            aria-label="Attorney-Ready Demand Package sections"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                ref={t.id === "letter" ? letterTabRef : undefined}
                type="button"
                role="tab"
                aria-selected={t.id === activeTab}
                  onClick={() => {
                    setActiveTab(t.id);
                    setHighlightedTargetId(null);
                    setReturnContext(null);
                    trackSiteEvent("binder_tab_selected", {
                      tab: t.id,
                      source: "records_to_demand",
                    });
                  }}
              >
                {t.label}
              </button>
            ))}
          </div>
          <span className="data-mono" style={{ color: metaColor }}>
            {MATTER_2048_BINDER.binderMeta}
          </span>
        </div>

        <div className={`binder-sheet ${theme === "light" ? "is-light" : ""}`}>
          <div className="binder-sheet-header">
            <div style={{ display: "grid", gap: "0.25rem" }}>
              <div>
                <strong>{MATTER_2048_BINDER.publicCaption}</strong>
              </div>
              <span className="muted" style={{ fontSize: "var(--text-sm)" }}>
                {MATTER_2048_BINDER.ownerLine} · {SAMPLE_TAG}
              </span>
            </div>
            <div>
              <span className="data-mono">
                {MATTER_2048_BINDER.totals.reconciledHeadline}
              </span>
            </div>
          </div>

          <div className="rtd-binder-body">
            {returnContext && activeTab !== "letter" && (
              <div className="rtd-return-bar" role="region" aria-label="Return to claim trace">
                <span>
                  Viewing source from claim trace:{" "}
                  <strong>{returnContext.contextLabel}</strong>
                </span>
                <button
                  type="button"
                  className="rtd-return-btn"
                  onClick={handleReturnToClaim}
                >
                  &larr; Back to selected claim
                </button>
              </div>
            )}

            {activeTab === "letter" && (
              <div>
                <div
                  ref={traceSectionRef}
                  className="rtd-trace-panel"
                  aria-label="Claim-to-source verification preview for Simulated Matter #2048"
                >
                  <div className="rtd-trace-head">
                    <div>
                      <span className="rtd-trace-kicker">
                        Claim-to-source trace · Aug 10 interim web draft
                      </span>
                      <h2>Select a draft claim to inspect its source and audit trail</h2>
                    </div>
                    <a
                      href="#rtd-full-outward-draft"
                      className="text-link rtd-trace-full-link"
                    >
                      Read complete Aug 10 draft ↓
                    </a>
                  </div>

                  <div className="rtd-trace-grid">
                    <div
                      className="rtd-trace-claims"
                      role="group"
                      aria-label="Selectable draft claims"
                    >
                      {MATTER_2048_CLAIM_TRACES.map((trace) => {
                        const isSelected = trace.id === selectedTrace.id;
                        return (
                          <button
                            key={trace.id}
                            ref={(node) => {
                              claimButtonRefs.current[trace.id] = node;
                            }}
                            type="button"
                            className={`rtd-claim-btn ${isSelected ? "is-selected" : ""}`}
                            aria-pressed={isSelected}
                            onClick={() => setSelectedClaimId(trace.id)}
                          >
                            <div className="rtd-claim-btn-meta">
                              <span className="rtd-claim-pill">{trace.pill}</span>
                              <span className="rtd-claim-loc">
                                {trace.draftLocation}
                              </span>
                            </div>
                            <blockquote className="rtd-claim-quote">
                              &ldquo;{trace.exactQuote}&rdquo;
                            </blockquote>
                            {trace.quoteNote && (
                              <span className="rtd-claim-subnote">
                                {trace.quoteNote}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div
                      className="rtd-trace-source"
                      aria-live="polite"
                      aria-label={`Source evidence and audit notes for ${selectedTrace.label}`}
                    >
                      <div className="rtd-evidence-card">
                        <span className="rtd-panel-kicker is-provider">
                          {selectedTrace.providerEvidence.heading}
                        </span>
                        <p className="rtd-panel-summary">
                          {selectedTrace.providerEvidence.summary}
                        </p>
                        <dl className="rtd-evidence-rows">
                          {selectedTrace.providerEvidence.rows.map((row) => (
                            <div
                              key={row.sourceId}
                              className={`rtd-evidence-row ${row.tone ? `is-${row.tone}` : ""}`}
                            >
                              <dt>{row.sourceId}</dt>
                              <dd>
                                <span className="rtd-ev-detail">{row.detail}</span>
                                <strong className="rtd-ev-amt">{row.amount}</strong>
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>

                      <div className="rtd-audit-card">
                        <span className="rtd-panel-kicker is-audit">
                          {selectedTrace.catenaAnalysis.heading}
                        </span>
                        <p className="rtd-audit-math">
                          {selectedTrace.catenaAnalysis.mathLine}
                        </p>
                        <ul className="rtd-audit-points">
                          <li>{selectedTrace.catenaAnalysis.interimStatus}</li>
                          <li>{selectedTrace.catenaAnalysis.laterStatus}</li>
                          <li>{selectedTrace.catenaAnalysis.firmFollowUp}</li>
                        </ul>
                      </div>

                      <div className="rtd-jump-row">
                        {selectedTrace.jumps.map((jump) => (
                          <button
                            key={jump.targetId}
                            type="button"
                            className="rtd-jump-btn"
                            onClick={() => handleJumpToSource(jump)}
                          >
                            {jump.label} &rarr;
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div id="rtd-full-outward-draft" className="rtd-full-draft-wrap">
                  <DraftDemandLetterView showPartBanner subheadingAs="h3" />
                </div>
              </div>
            )}

            {activeTab === "chronology" && (
              <div>
                <div className="chronology-toolbar">
                  <span className="proof-meta-inline">
                    Aug 10 interim timeline · {MATTER_2048_PROOF.totals.verified}{" "}
                    verified (4 providers)
                  </span>
                  <div
                    className="segmented-toggle"
                    role="group"
                    aria-label="Chronology audience view"
                  >
                    <button
                      type="button"
                      className={`seg-btn ${timelineMode === "attorney" ? "is-active" : ""}`}
                      onClick={() => {
                        setTimelineMode("attorney");
                        trackSiteEvent("timeline_view_toggled", {
                          mode: "attorney",
                          source: "records_to_demand",
                        });
                      }}
                    >
                      Attorney Readiness View
                    </button>
                    <button
                      type="button"
                      className={`seg-btn ${timelineMode === "exhibit" ? "is-active" : ""}`}
                      onClick={() => {
                        setTimelineMode("exhibit");
                        trackSiteEvent("timeline_view_toggled", {
                          mode: "exhibit",
                          source: "records_to_demand",
                        });
                      }}
                    >
                      Adjuster Exhibit View
                    </button>
                  </div>
                </div>

                <TreatmentTimelineChart active />

                <div className="chronology-list">
                  {visibleChron.map((row) => (
                    <div
                      key={row.id}
                      className={`chron-row ${row.internalOnly ? "chron-internal" : ""}`}
                    >
                      <span>{row.date}</span>
                      <div>
                        <strong>{row.title}</strong>
                        <p>{row.detail}</p>
                      </div>
                      {row.internalOnly ? (
                        <span>{row.amount}</span>
                      ) : (
                        <strong>{row.amount}</strong>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "specials" && (
              <SpecialsAuditBridge
                showPartBanner
                highlightedId={highlightedTargetId}
              />
            )}

            {activeTab === "exhibits" && (
              <div>
                <div className="part-banner part-banner-internal">
                  <strong>
                    Part II · Gaps &amp; Dispositions · Internal audit notes ·
                    not for sending
                  </strong>
                  <span>Aug 10 Interim</span>
                </div>

                <div className="gap-cards">
                  <div
                    id="gap-bv07"
                    className={`gap-card highlightable-row ${highlightedTargetId === "gap-bv07" ? "is-highlighted" : ""}`}
                  >
                    <strong>
                      Gap 01 · Briarwood PT #BV-07 ($220.00 held out on 07/19)
                    </strong>
                    <BriarwoodPtStrip autoScrollToGap />
                    <p>
                      Raw ledger (Ex. D-B1) totaled $2,715.00. Catena excluded
                      the $75.00 missed-visit admin fee (06/18 ADMIN-NS),
                      verified 11 signed daily SOAP notes (Ex. D-S1 to S11 =
                      $2,420.00), and held out $220.00 (07/19 CPT 97110 x 2)
                      while pursuing the missing signed note opened August 5.
                    </p>
                    <p>
                      <strong>Aug 10 Status &amp; Policy Path:</strong> Held
                      outside {MATTER_2048_PROOF.totals.verified} interim
                      specials while follow-ups run. In the completed August 28
                      sample PDF, three follow-ups exhaust August 19 and Catena
                      closes the exclusion under Firm Policy Card on August 20,
                      routing the combined $295.00 question to Maya Torres
                      (excluded charges do not establish client debt; counsel
                      override remains optional).
                    </p>
                  </div>

                  <div className="gap-card">
                    <strong>
                      Gap 02 · Lindenwood Regional ED Chart &amp; UB-04 (Ex. E ·
                      Open Aug 10)
                    </strong>
                    <p>
                      Retrieval remains open on the August 10 interim draft (
                      {MATTER_2048_PROOF.totals.verified}) while HIM supervisor
                      follow-ups continue. In the on-demand August 28 sample
                      PDF, HIM Director escalation unlocks Ex. E-R1 to R5 and
                      UB-04 Ex. E-B1 ($3,420.00) on August 27, bringing verified
                      specials to {MATTER_2048_PROOF.aug28.verifiedFinal}.
                    </p>
                  </div>

                  <div className="gap-card">
                    <strong>
                      Disbursement · Health-Plan Subrogation Itemization
                    </strong>
                    <p>
                      Preliminary notice logged and routed to Maya Torres for
                      lien verification and resolution prior to settlement
                      disbursement (reserved strictly to the firm).
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "scope" && <ScopeBoundariesView />}
          </div>
        </div>

        <div
          className={`binder-below-bar ${theme === "light" ? "is-light" : ""}`}
        >
          <p style={{ fontSize: "var(--text-sm)" }}>
            {pkg.draftingToolAlternative}
          </p>
          {showPrintAction && (
            <button
              type="button"
              className="btn-secondary no-print"
              onClick={() => {
                trackSiteEvent("brief_printed");
                window.print();
              }}
            >
              Print this brief
            </button>
          )}
        </div>
      </div>

      {/* Complete Printable Matter #2048 Brief (Screen-hidden, printed in @media print) */}
      {showPrintAction && (
        <div className="print-only-binder-sections" aria-hidden="true">
          <div className="print-block">
            <div className="print-masthead">
              <strong>{COMMERCIAL.contractingParty}</strong> ·
              https://www.catenaos.com · {CONTACT_EMAIL}
            </div>
            <p className="data-mono print-sim-banner">{SAMPLE_TAG}</p>
            <h2 className="print-brief-title">
              Sample Matter #2048 · August 10 Interim Draft &amp; Internal Audit
              Brief
            </h2>
            <p>{MATTER_2048_BINDER.publicCaption}</p>
            <p className="data-mono" style={{ marginTop: "0.4rem" }}>
              {MATTER_2048_BINDER.ownerLine} ·{" "}
              {MATTER_2048_BINDER.totals.reconciledHeadline}
            </p>
          </div>

          <div className="print-block">
            <h3>Part I · August 10 Interim Draft Letter (Outward)</h3>
            <p className="data-mono">
              {MATTER_2048_PROOF.outwardLetter.firmName} ·{" "}
              {MATTER_2048_PROOF.outwardLetter.reLine}
            </p>
            {MATTER_2048_PROOF.outwardLetter.sections.map((section) => (
              <p key={section.heading} style={{ marginTop: "0.5rem" }}>
                <strong>{section.heading}</strong> {section.body}
              </p>
            ))}
            <p style={{ marginTop: "0.5rem" }}>
              <strong>
                {MATTER_2048_PROOF.outwardLetter.counselReviewBox.heading}:
              </strong>{" "}
              {MATTER_2048_PROOF.outwardLetter.counselReviewBox.detail}
            </p>
          </div>

          <div className="print-block">
            <h3>
              Part II · Page-Cited Medical Chronology (April 9 to July 28 · Aug
              10 Interim)
            </h3>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Provider</th>
                  <th>Clinical Event &amp; Audit Note</th>
                  <th>Service $</th>
                  <th>Cum. Verified</th>
                  <th>Source ID</th>
                </tr>
              </thead>
              <tbody>
                {MATTER_2048_BINDER.chronology.map((c) => (
                  <tr key={c.id}>
                    <td className="data-mono">{c.date}</td>
                    <td>{c.provider}</td>
                    <td>{c.event}</td>
                    <td className="data-mono">{c.serviceFormatted}</td>
                    <td className="data-mono">
                      {c.cumulativeVerifiedFormatted}
                    </td>
                    <td className="data-mono">{c.citation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="print-block print-keep-together">
            <h3>
              Part III · Specials &amp; Bill-to-Visit Reconciliation (Aug 10
              Interim)
            </h3>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>Provider (Exhibit)</th>
                  <th>Raw</th>
                  <th>Admin</th>
                  <th>Clinical</th>
                  <th>Held Out</th>
                  <th>Verified $</th>
                  <th>Source Citation</th>
                </tr>
              </thead>
              <tbody>
                {MATTER_2048_BINDER.lineItems.map((line) => (
                  <tr key={line.id}>
                    <td>
                      {line.provider} ({line.exhibitCode})
                    </td>
                    <td className="data-mono">{line.rawAmount}</td>
                    <td className="data-mono">{line.adminAmount}</td>
                    <td className="data-mono">{line.amount}</td>
                    <td className="data-mono">
                      {line.pendingCents > 0
                        ? `-${line.pendingAmount}`
                        : "$0.00"}
                    </td>
                    <td className="data-mono">{line.verifiedAmount}</td>
                    <td className="data-mono">{line.citation}</td>
                  </tr>
                ))}
                <tr>
                  <td>
                    <strong>TOTAL (AUG 10 INTERIM)</strong>
                  </td>
                  <td className="data-mono">
                    <strong>{MATTER_2048_BINDER.totals.raw}</strong>
                  </td>
                  <td className="data-mono">
                    <strong>-{MATTER_2048_BINDER.totals.adminExcl}</strong>
                  </td>
                  <td className="data-mono">
                    <strong>{MATTER_2048_BINDER.totals.billed}</strong>
                  </td>
                  <td className="data-mono">
                    <strong>-{MATTER_2048_BINDER.totals.pending}</strong>
                  </td>
                  <td className="data-mono">
                    <strong>{MATTER_2048_BINDER.totals.verified}</strong>
                  </td>
                  <td className="data-mono">Lindenwood ED pending ($0.00)</td>
                </tr>
              </tbody>
            </table>
          </div>

          {briarwoodLine?.supportingBill.ledgerExcerpt && (
            <div className="print-block">
              <h3>Briarwood PT Ledger Excerpt (Ex. D-B1 · #BV-07)</h3>
              <table className="editorial-table">
                <thead>
                  <tr>
                    <th>DOS</th>
                    <th>CPT / Code</th>
                    <th>Description</th>
                    <th>Billed</th>
                    <th>Audit Note</th>
                  </tr>
                </thead>
                <tbody>
                  {briarwoodLine.supportingBill.ledgerExcerpt.map((row) => (
                    <tr key={`${row.dos}-${row.code}`}>
                      <td className="data-mono">{row.dos}</td>
                      <td className="data-mono">{row.code}</td>
                      <td>{row.description}</td>
                      <td className="data-mono">{row.billed}</td>
                      <td>{row.noteStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="print-block print-keep-together">
            <h3>Part IV · Exhibits Index &amp; Explicit Gaps (As of August 10)</h3>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>Exhibit</th>
                  <th>Document &amp; Contents</th>
                  <th>Reference IDs</th>
                  <th>Aug 10 Status</th>
                </tr>
              </thead>
              <tbody>
                {MATTER_2048_BINDER.exhibits.map((ex) => (
                  <tr key={ex.code}>
                    <td className="data-mono">{ex.code}</td>
                    <td>{ex.title}</td>
                    <td className="data-mono">{ex.pages}</td>
                    <td className="data-mono">{ex.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {MATTER_2048_BINDER.gaps.map((g) => (
              <p key={g.code} style={{ marginTop: "0.45rem" }}>
                <strong>
                  {g.code} · {g.title}:
                </strong>{" "}
                {g.action}
              </p>
            ))}
          </div>
        </div>
      )}

      {showBoundaryStrip && (
        <div className="deliverable-boundary-strip no-print">
          <div className="boundary-col">
            <h3>
              {showPriceLabel
                ? pkg.includedHeadline
                : "Included in the core pre-lit lane"}
            </h3>
            <ul className="deliverable-component-list">
              {pkg.components.map((comp) => (
                <li key={comp.title}>
                  <strong className="boundary-item-title">{comp.title}:</strong>{" "}
                  <span className="muted">{comp.detail}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="boundary-col">
            <h3>{pkg.attorneyStoppingLineHeadline}</h3>
            <p className="stopping-line-quote">{pkg.attorneyStoppingLine}</p>
            <p
              className="muted"
              style={{ marginTop: "0.85rem", fontSize: "var(--text-sm)" }}
            >
              Every demand draft, chronology entry, and specials ledger arrives
              staged with verified page citations so your attorney exercises sole
              legal judgment.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
