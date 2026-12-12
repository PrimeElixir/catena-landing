"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MONDAY_MEMO } from "@/data/sample-matters";
import { trackSiteEvent } from "@/lib/posthog";
import { useDialogFocusTrap } from "./proof/useDialogFocusTrap";

type DecisionOption = (typeof MONDAY_MEMO.decisions)[number]["options"][number];

function MailEnvelopeIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="1.5"
        y="3"
        width="13"
        height="10"
        rx="1.75"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M2.25 4.25L8 8.5L13.75 4.25"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AttachmentPaperclipIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M11.75 4.5L6.25 10C5.56 10.69 4.44 10.69 3.75 10C3.06 9.31 3.06 8.19 3.75 7.5L9.6 1.65C10.68 0.57 12.42 0.57 13.5 1.65C14.58 2.73 14.58 4.47 13.5 5.55L7.4 11.65C5.94 13.11 3.56 13.11 2.1 11.65C0.64 10.19 0.64 7.81 2.1 6.35L7.5 0.95"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MorningGlance() {
  const [chosenById, setChosenById] = useState<
    Record<string, DecisionOption | undefined>
  >({});
  const [drawerDecisionId, setDrawerDecisionId] = useState<string | null>(null);
  const [sourceOpen, setSourceOpen] = useState(false);
  const drawerRef = useRef<HTMLElement | null>(null);
  const activeTriggerRef = useRef<HTMLButtonElement | null>(null);
  const rowButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const closeDrawer = useCallback(() => {
    setDrawerDecisionId(null);
    setSourceOpen(false);
  }, []);

  useDialogFocusTrap(
    Boolean(drawerDecisionId),
    drawerRef,
    closeDrawer,
    activeTriggerRef,
  );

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
  const activeChosen = activeDrawerItem
    ? chosenById[activeDrawerItem.id]
    : undefined;

  const openEmailDrawer = (decisionId: string) => {
    activeTriggerRef.current = rowButtonRefs.current[decisionId] ?? null;
    setSourceOpen(false);
    setDrawerDecisionId(decisionId);
    trackSiteEvent("glance_drilldown_opened", {
      decision_id: decisionId,
      surface: "outlook_email_drawer",
    });
  };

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

  const resetDecision = (decisionId: string) => {
    setChosenById((prev) => {
      const next = { ...prev };
      delete next[decisionId];
      return next;
    });
  };

  return (
    <>
      <div className="glance-intro-strip">
        <p className="glance-intro-lead">
          When your team needs to decide, we send the question and supporting
          evidence to your inbox. No additional dashboard to monitor.
        </p>
        <p className="glance-intro-explain">
          AI handles routine follow-up under your firm&apos;s rules.
          Catena&apos;s operators handle exceptions within the authority you
          give them. When a decision belongs to your firm, we send it with the
          evidence.
        </p>
      </div>

      <div className="glance-stage-v2" aria-label="Simulated Morning Glance">
        <div className="glance-topbar-v2">
          <div className="glance-topbar-left">
            <strong className="glance-firm-name-v2">
              {MONDAY_MEMO.firmName}
            </strong>
            <span className="glance-sim-pill">Simulated firm</span>
          </div>
          <span className="glance-time">
            One illustrative day · {MONDAY_MEMO.dateLabel}
          </span>
        </div>

        <div className="glance-ratio-row">
          <p className="glance-ratio">
            {MONDAY_MEMO.totalCasesCount} pre-suit matters.{" "}
            <span className="glance-need-inline">{topbarNeedText}</span>
          </p>
          <span className="glance-ratio-sim-note">
            Simulated firm · illustrative single-day counts
          </span>
        </div>

        <div
          className="proportion-bar"
          role="img"
          aria-label={`Simulated caseload breakdown: ${readyCases} ready for demand, ${handlingCases} handled by Catena, ${remaining} needing your office today`}
        >
          <div
            className="prop-seg prop-ready"
            style={{
              width: `${(readyCases / MONDAY_MEMO.totalCasesCount) * 100}%`,
            }}
          />
          <div
            className="prop-seg prop-auto"
            style={{
              width: `${(handlingCases / MONDAY_MEMO.totalCasesCount) * 100}%`,
            }}
          />
          <div
            className="prop-seg prop-action"
            style={{
              width: `${(remaining / MONDAY_MEMO.totalCasesCount) * 100}%`,
            }}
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
                  : "Illustrative firm decisions routed to your staff or attorney by email."}
              </p>
            </div>
          </div>

          <div className="decision-zone">
            <div className="decision-zone-head">
              <span className="decision-zone-label">
                Decisions routed to your firm&apos;s inbox today (Simulated
                firm)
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
                return (
                  <div
                    key={item.id}
                    className={`decision-row ${chosen ? "is-resolved" : ""}`}
                  >
                    <div className="decision-main">
                      <div className="decision-meta">
                        <span className="decision-matter">{item.rowLabel}</span>
                        <span className="decision-owner">
                          Routed to {item.recipientName}, {item.recipientRole}
                        </span>
                      </div>
                      <p className="decision-prompt">{item.decisionPrompt}</p>
                      <p className="decision-desc">{item.summary}</p>
                      {chosen && (
                        <p className="decision-outcome">{chosen.outcome}</p>
                      )}
                    </div>
                    <div className="decision-actions">
                      <button
                        ref={(el) => {
                          rowButtonRefs.current[item.id] = el;
                        }}
                        type="button"
                        className={
                          chosen
                            ? "btn-outline-sm decision-email-btn"
                            : "btn-email-action decision-email-btn"
                        }
                        onClick={() => openEmailDrawer(item.id)}
                      >
                        <MailEnvelopeIcon />
                        <span>
                          {chosen
                            ? "View response in email →"
                            : "Open decision in email →"}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="glance-footer-v2">
          <span>
            Simulated firm sample data · No real patient or client information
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
              className="drawer outlook-drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby="outlook-email-subject"
            >
              {/* 1. MAIL HEADER: Recognizable Outlook reading-pane chrome */}
              <div className="outlook-chrome-bar">
                <div className="outlook-brand-group">
                  <span className="outlook-mail-badge" aria-hidden="true">
                    <MailEnvelopeIcon />
                  </span>
                  <span className="outlook-client-label">Outlook</span>
                  <span className="outlook-sim-badge">Simulated email</span>
                </div>
                <button
                  type="button"
                  className="outlook-close-btn"
                  onClick={closeDrawer}
                  aria-label="Close simulated email"
                >
                  &times;
                </button>
              </div>

              <div className="outlook-message-header">
                <h3 id="outlook-email-subject" className="outlook-subject">
                  {activeDrawerItem.emailSubject}
                </h3>
                <div className="outlook-sender-row">
                  <div className="outlook-avatar" aria-hidden="true">
                    C
                  </div>
                  <div className="outlook-sender-meta">
                    <div className="outlook-sender-top">
                      <span className="outlook-sender-name">
                        <strong>{activeDrawerItem.senderName}</strong>{" "}
                        <span className="outlook-sender-addr">
                          &lt;{activeDrawerItem.senderEmail}&gt;
                        </span>
                      </span>
                      <span className="outlook-timestamp">
                        {activeDrawerItem.emailTimestamp}
                      </span>
                    </div>
                    <div className="outlook-recipient-line">
                      <span className="outlook-to-label">To:</span>{" "}
                      <span>
                        {activeDrawerItem.recipientName},{" "}
                        {activeDrawerItem.recipientRole}
                      </span>{" "}
                      <span className="outlook-recipient-addr">
                        &lt;{activeDrawerItem.recipientEmail}&gt;
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. HTML EMAIL BODY */}
              <div className="outlook-scroll-body">
                <div className="outlook-email-card">
                  <div className="outlook-email-banner">
                    <span className="outlook-email-brand">Catena</span>
                    <span className="outlook-email-matter-pill">
                      Matter #{activeDrawerItem.matterNum}
                    </span>
                  </div>

                  <div className="outlook-email-content">
                    <p className="outlook-decision-lead">
                      {activeDrawerItem.decisionPrompt}
                    </p>

                    <div className="outlook-section-block">
                      <div className="outlook-section-label">
                        Why this came to you
                      </div>
                      <p className="outlook-section-text">
                        {activeDrawerItem.whyRouted}
                      </p>
                    </div>

                    <div className="outlook-section-block outlook-evidence-box">
                      <div className="outlook-section-label">
                        Supporting evidence
                      </div>
                      <p className="outlook-section-text">
                        {activeDrawerItem.proofExcerpt}
                      </p>
                      <div className="outlook-source-bar">
                        <button
                          type="button"
                          className="outlook-source-link"
                          aria-expanded={sourceOpen}
                          aria-controls={`source-preview-${activeDrawerItem.id}`}
                          onClick={() => setSourceOpen((prev) => !prev)}
                        >
                          <AttachmentPaperclipIcon />
                          <span>
                            {sourceOpen
                              ? `Hide ${activeDrawerItem.sourceLinkLabel.toLowerCase()}`
                              : `Open ${activeDrawerItem.sourceLinkLabel.toLowerCase()}`}
                          </span>
                        </button>
                      </div>

                      {sourceOpen && (
                        <div
                          id={`source-preview-${activeDrawerItem.id}`}
                          className="outlook-source-preview"
                        >
                          <div className="outlook-source-preview-head">
                            <strong>
                              {activeDrawerItem.sourcePreview.docTitle}
                            </strong>
                            <span>
                              {activeDrawerItem.sourcePreview.docMeta}
                            </span>
                          </div>
                          <dl className="outlook-source-rows">
                            {activeDrawerItem.sourcePreview.rows.map((row) => (
                              <div
                                key={row.label}
                                className="outlook-source-row"
                              >
                                <dt>
                                  <strong>{row.label}</strong>
                                  <span>{row.detail}</span>
                                </dt>
                                <dd>{row.value}</dd>
                              </div>
                            ))}
                          </dl>
                          <p className="outlook-source-footnote">
                            {activeDrawerItem.sourcePreview.footnote}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* 3. ACTION BUTTONS & IN-PLACE ONE-TIME RESPONSE */}
                    <div className="outlook-actions-section">
                      <div className="outlook-section-label">
                        Record a one-time response
                      </div>
                      <div className="outlook-choice-row">
                        {activeDrawerItem.options.map((opt, idx) => {
                          const isSelected = activeChosen?.id === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={isSelected}
                              className={`outlook-choice-btn ${
                                isSelected
                                  ? "is-selected"
                                  : idx === 0
                                    ? "is-primary-choice"
                                    : "is-secondary-choice"
                              }`}
                              onClick={() =>
                                recordDecision(activeDrawerItem.id, opt)
                              }
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>

                      {activeChosen && (
                        <div
                          className="outlook-response-confirm"
                          role="status"
                          aria-live="polite"
                        >
                          <div className="outlook-confirm-head">
                            <strong>Simulated response recorded</strong>
                            <button
                              type="button"
                              className="outlook-reset-btn"
                              onClick={() =>
                                resetDecision(activeDrawerItem.id)
                              }
                            >
                              Reset simulated response
                            </button>
                          </div>
                          <p className="outlook-confirm-choice">
                            {activeChosen.outcome}
                          </p>
                          <p className="outlook-confirm-next">
                            <strong>What Catena will do next:</strong>{" "}
                            {activeChosen.nextStep}
                          </p>
                        </div>
                      )}
                    </div>

                    <p className="outlook-email-footnote">
                      <strong>One-time decision:</strong> This response applies
                      only to Matter #{activeDrawerItem.matterNum}. Changing
                      future firm rules requires separate authorization. Outlook
                      illustrates one delivery route; your firm&apos;s setup may
                      use an email action or a link to a secure response form.
                      Attorney judgment stays with counsel. Client calls and
                      written replies go to firm staff. No live message or real
                      approval is sent here.
                    </p>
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
