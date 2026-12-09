"use client";

import { useState } from "react";
import { MONDAY_MEMO, SAMPLE_TAG } from "@/data/sample-matters";
import { trackSiteEvent } from "@/lib/posthog";

export function MorningGlance() {
  const [activeDecisionId, setActiveDecisionId] = useState<string | null>(null);
  const [chosenOptions, setChosenOptions] = useState<
    Record<string, { id: string; label: string; outcome: string }>
  >({});

  const activeItem = activeDecisionId
    ? MONDAY_MEMO.decisions.find((d) => d.id === activeDecisionId) || null
    : null;

  if (activeItem) {
    const chosen = chosenOptions[activeItem.id] || null;
    return (
      <div className="glance-stage">
        <div className="glance-topbar">
          <div className="glance-firm-id">
            <span className="data-mono">{activeItem.matterCode}</span>
            <span className="glance-firm-name">{activeItem.headline}</span>
          </div>
          <button
            type="button"
            className="glance-drill-trigger"
            onClick={() => setActiveDecisionId(null)}
          >
            Return to Morning Glance
          </button>
        </div>

        <div className="drilldown-panel">
          <div className="drilldown-header">
            <div>
              <h3>{activeItem.decisionPrompt}</h3>
              <p
                className="muted"
                style={{ fontSize: "var(--text-sm)", marginTop: "0.25rem" }}
              >
                Routed to {activeItem.owner} ({activeItem.roleClass})
              </p>
            </div>
            <span className="data-mono">{activeItem.proofCitation}</span>
          </div>

          <div className="drilldown-grid">
            <div className="drilldown-proof-box">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "0.5rem",
                }}
              >
                <strong>Underlying record proof</strong>
                <span className="data-mono">Verified</span>
              </div>
              <p className="drilldown-proof-excerpt">
                {activeItem.proofExcerpt}
              </p>
            </div>

            <div>
              <strong>Choose once (direct decision view)</strong>
              <div className="drilldown-options">
                {activeItem.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`drilldown-option-btn ${chosen?.id === opt.id ? "is-chosen" : ""}`}
                    onClick={() => {
                      setChosenOptions((prev) => ({
                        ...prev,
                        [activeItem.id]: opt,
                      }));
                      trackSiteEvent("glance_decision_recorded", {
                        decision_id: activeItem.id,
                        option_id: opt.id,
                      });
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {chosen && (
                <div className="drilldown-outcome">
                  <strong>Decision synced:</strong> {chosen.outcome}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="glance-footer-bar">
          <span>
            No portal navigation needed. Your choice updates the matter thread
            directly.
          </span>
          <span className="glance-sample-note">{SAMPLE_TAG}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="glance-stage">
      <div className="glance-topbar">
        <div className="glance-firm-id">
          <span className="glance-firm-name">{MONDAY_MEMO.firmName}</span>
          <span className="data-mono">{MONDAY_MEMO.totalPreSuitCases}</span>
        </div>
        <div className="glance-meta-right">
          <span className="data-mono">{MONDAY_MEMO.dateLabel}</span>
        </div>
      </div>

      <div className="glance-summary-strip">
        {MONDAY_MEMO.summaryBands.map((band) => (
          <div
            key={band.id}
            className={
              band.tone === "emerald"
                ? "glance-summary-cell is-emerald"
                : "glance-summary-cell"
            }
          >
            <div className="glance-cell-label">{band.status}</div>
            <div className="glance-cell-metric">
              <span className="data-mono">{band.amount}</span>
              <span>
                in verified medical bills ·{" "}
                <span className="data-mono">{band.count}</span>
              </span>
            </div>
            <p className="glance-cell-detail">{band.detail}</p>
          </div>
        ))}
      </div>

      <div className="glance-decisions-block">
        <div className="glance-action-header">
          <span className="glance-action-title">
            Needs your office today (
            <span className="data-mono">{MONDAY_MEMO.decisions.length}</span>)
          </span>
          <span className="glance-sample-note">{SAMPLE_TAG}</span>
        </div>

        <div className="glance-decision-list">
          {MONDAY_MEMO.decisions.map((item) => {
            const chosen = chosenOptions[item.id];
            return (
              <div
                key={item.id}
                className={
                  chosen
                    ? "glance-decision-row is-resolved"
                    : "glance-decision-row"
                }
              >
                <div>
                  <div className="glance-row-meta">
                    <span className="data-mono">{item.matterCode}</span>
                    <span>{item.owner}</span>
                  </div>
                  <h3>{item.headline}</h3>
                  <p className="glance-row-summary">{item.summary}</p>
                </div>
                <div>
                  {chosen ? (
                    <div className="drilldown-outcome">
                      <strong>Recorded:</strong> {chosen.label}.{" "}
                      {chosen.outcome}
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="glance-drill-trigger"
                      onClick={() => {
                        setActiveDecisionId(item.id);
                        trackSiteEvent("glance_drilldown_opened", {
                          decision_id: item.id,
                        });
                      }}
                    >
                      Inspect proof &amp; decide
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="glance-footer-bar">
        <span>Morning Glance · {MONDAY_MEMO.syncLabel}</span>
        <span className="data-mono">{MONDAY_MEMO.footerHealth}</span>
      </div>
    </div>
  );
}
