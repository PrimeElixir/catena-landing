"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MONDAY_MEMO } from "@/data/sample-matters";
import { trackSiteEvent } from "@/lib/posthog";
import { useDialogFocusTrap } from "./proof/useDialogFocusTrap";

type DecisionOption = (typeof MONDAY_MEMO.decisions)[number]["options"][number];

export function MorningGlance() {
  const [chosenById, setChosenById] = useState<
    Record<string, DecisionOption | undefined>
  >({});
  const [drawerDecisionId, setDrawerDecisionId] = useState<string | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);

  const closeDrawer = () => setDrawerDecisionId(null);
  useDialogFocusTrap(Boolean(drawerDecisionId), drawerRef, closeDrawer);

  let readyCases = MONDAY_MEMO.baseReadyCount;
  let handlingCases = MONDAY_MEMO.baseHandlingCount;
  let remaining = 0;

  for (const decision of MONDAY_MEMO.decisions) {
    const chosen = chosenById[decision.id];
    if (!chosen) {
      remaining += 1;
    } else if (chosen.targetBucket === "ready") {
      readyCases += 1;
    } else {
      handlingCases += 1;
    }
  }

  const paralegalOpen = !chosenById["elena"];
  const attorneyOpen = !chosenById["drew"];
  const remainingSublabel =
    paralegalOpen && attorneyOpen
      ? "1 paralegal call · 1 attorney decision"
      : paralegalOpen
        ? "1 paralegal call remaining"
        : attorneyOpen
          ? "1 attorney decision remaining"
          : "All Monday decisions recorded";

  const topbarNeedText =
    remaining === 1
      ? "1 needs your office today."
      : `${remaining} need your office today.`;

  const activeDrawerItem = drawerDecisionId
    ? MONDAY_MEMO.decisions.find((d) => d.id === drawerDecisionId) ?? null
    : null;

  const recordDecision = (decisionId: string, option: DecisionOption) => {
    setChosenById((prev) => ({
      ...prev,
      [decisionId]: option,
    }));
    trackSiteEvent("glance_decision_recorded", {
      decision_id: decisionId,
      option_id: option.id,
      target_bucket: option.targetBucket,
    });
  };

  return (
    <>
      <div className="glance-stage-v2" aria-label="Simulated Morning Glance">
        <div className="glance-topbar-v2">
          <strong className="glance-firm-name-v2">
            {MONDAY_MEMO.firmName}{" "}
            <span className="glance-sim-tag">(simulated firm)</span>
          </strong>
          <span className="glance-time">{MONDAY_MEMO.dateLabel}</span>
        </div>

        <div className="glance-ratio-row">
          <p className="glance-ratio">
            {MONDAY_MEMO.totalCasesCount} pre-suit matters.{" "}
            <span className="glance-need-inline">{topbarNeedText}</span>
          </p>
        </div>

        <div
          className="proportion-bar"
          role="img"
          aria-label={`Simulated caseload breakdown: ${readyCases} ready for demand, ${handlingCases} handled by Catena, ${remaining} needing your office today`}
        >
          <div
            className="prop-seg prop-ready"
            style={{ width: `${(readyCases / MONDAY_MEMO.totalCasesCount) * 100}%` }}
          />
          <div
            className="prop-seg prop-auto"
            style={{
              width: `${(handlingCases / MONDAY_MEMO.totalCasesCount) * 100}%`,
            }}
          />
          <div
            className="prop-seg prop-action"
            style={{ width: `${(remaining / MONDAY_MEMO.totalCasesCount) * 100}%` }}
          />
        </div>

        <div className="glance-body">
          <div className="glance-metrics">
            <div className="metric-col metric-ready">
              <div className="metric-label">Ready for demand</div>
              <div className="metric-value">
                {MONDAY_MEMO.summaryBands[0].amount}
              </div>
              <div className="metric-count">
                {readyCases} cases · verified medical bills
              </div>
              <p className="metric-note">
                {MONDAY_MEMO.summaryBands[0].detail}
              </p>
            </div>

            <div className="metric-col metric-auto">
              <div className="metric-label">Catena is handling</div>
              <div className="metric-value">
                {MONDAY_MEMO.summaryBands[1].amount}
              </div>
              <div className="metric-count">
                {handlingCases} cases · verified medical bills
              </div>
              <p className="metric-note">
                {MONDAY_MEMO.summaryBands[1].detail}
              </p>
            </div>

            <div className="metric-col metric-action">
              <div className="metric-label">Needs your office today</div>
              <div className="metric-value metric-value-alert">{remaining}</div>
              <div className="metric-count">{remainingSublabel}</div>
              <p className="metric-note">
                {remaining === 0
                  ? "All simulated exceptions recorded for Monday."
                  : "Simulated firm exceptions reserved for your staff or attorney."}
              </p>
            </div>
          </div>

          <div className="decision-zone">
            <div className="decision-zone-head">
              <span className="decision-zone-label">
                Decisions reserved for your firm today (Simulated)
              </span>
              {remaining < MONDAY_MEMO.decisions.length && (
                <button
                  type="button"
                  className="text-action"
                  onClick={() => setChosenById({})}
                >
                  Reset simulated morning
                </button>
              )}
            </div>

            <div className="decision-list">
              {MONDAY_MEMO.decisions.map((item) => {
                const chosen = chosenById[item.id];
                const quickOption =
                  item.options.find((o) => o.id === item.quickOptionId) ??
                  item.options[0];
                return (
                  <div
                    key={item.id}
                    className={`decision-row ${chosen ? "is-resolved" : ""}`}
                  >
                    <div className="decision-main">
                      <div className="decision-meta">
                        <span className="decision-matter">
                          {item.matterCode} · {item.headline}
                        </span>
                        <span className="decision-owner">
                          {item.owner} ({item.roleClass})
                        </span>
                      </div>
                      <p className="decision-prompt">{item.decisionPrompt}</p>
                      <p className="decision-desc">{item.summary}</p>
                      {chosen && (
                        <p className="decision-outcome">{chosen.outcome}</p>
                      )}
                    </div>
                    {!chosen && (
                      <div className="decision-actions">
                        <button
                          type="button"
                          className="text-action"
                          onClick={() => {
                            setDrawerDecisionId(item.id);
                            trackSiteEvent("glance_drilldown_opened", {
                              decision_id: item.id,
                            });
                          }}
                        >
                          Inspect proof &amp; decide
                        </button>
                        <button
                          type="button"
                          className="btn-outline-sm"
                          onClick={() => recordDecision(item.id, quickOption)}
                        >
                          {item.quickLabel}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="glance-footer-v2">
          <span>
            Simulated sample data · No real patient or client information
          </span>
          <Link
            className="text-link"
            href="/records-to-demand"
            onClick={() =>
              trackSiteEvent("brief_inspection_clicked", {
                cta: "glance_open_brief",
              })
            }
          >
            Open printable brief
          </Link>
        </div>
      </div>

      {activeDrawerItem &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="modal-backdrop"
            onClick={(event) => {
              if (event.target === event.currentTarget) closeDrawer();
            }}
          >
            <aside
              ref={drawerRef}
              className="drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby="decision-drawer-title"
            >
              <div className="drawer-header">
                <div>
                  <div className="drawer-kicker">
                    {activeDrawerItem.matterCode} · {activeDrawerItem.owner} (
                    {activeDrawerItem.roleClass}) · Simulated
                  </div>
                  <h3 id="decision-drawer-title">{activeDrawerItem.headline}</h3>
                </div>
                <button
                  type="button"
                  className="drawer-close"
                  onClick={closeDrawer}
                  aria-label="Close decision drawer"
                >
                  &times;
                </button>
              </div>

              <div className="drawer-body">
                <div className="decision-detail-box">
                  <div className="decision-prompt-box">
                    <strong>Decision needed</strong>
                    <p>{activeDrawerItem.decisionPrompt}</p>
                  </div>
                  <div className="decision-fact">
                    <strong>
                      Underlying proof ({activeDrawerItem.proofCitation})
                    </strong>
                    {activeDrawerItem.proofExcerpt}
                  </div>
                  <div className="decision-fact">
                    <strong>Firm boundary</strong>
                    {activeDrawerItem.firmRule}
                  </div>
                  <div className="decision-choice-row">
                    {activeDrawerItem.options.map((opt, idx) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={
                          idx === 0
                            ? "btn-primary btn-primary-sm"
                            : "btn-outline-sm"
                        }
                        onClick={() => {
                          recordDecision(activeDrawerItem.id, opt);
                          closeDrawer();
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          </div>,
          document.body,
        )}
    </>
  );
}
