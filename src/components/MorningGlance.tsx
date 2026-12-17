"use client";

import Link from "next/link";
import { useCallback, useImperativeHandle, useRef, useState, type Ref } from "react";
import { createPortal } from "react-dom";
import { MONDAY_MEMO } from "@/data/sample-matters";
import { getFilmEngagementContext } from "@/lib/film";
import { trackSiteEvent } from "@/lib/posthog";
import { useDialogFocusTrap } from "./proof/useDialogFocusTrap";

type DecisionItem = (typeof MONDAY_MEMO.decisions)[number];
type DecisionOption = DecisionItem["options"][number];
type DrawerSurface = "outlook" | "desk";
type AuthorityMode = "policy-and-matter" | "matter-only" | "escalate-only";
type PolicyState =
  | "recommended"
  | "declined"
  | "proposed"
  | "reviewing"
  | "active"
  | "revoked";

interface EscalationRecord {
  note: string;
  sentAt: string;
}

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

function CatenaDeskMark() {
  return (
    <svg
      width="18"
      height="14"
      viewBox="0 0 22 16"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="7.5"
        cy="8"
        r="5.25"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <circle
        cx="14.5"
        cy="8"
        r="5.25"
        stroke="#A5B4FC"
        strokeWidth="1.75"
      />
    </svg>
  );
}

function LockSmallIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="2.75"
        y="6.25"
        width="8.5"
        height="6"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <path
        d="M4.5 6.25V4.5C4.5 3.12 5.62 2 7 2C8.38 2 9.5 3.12 9.5 4.5V6.25"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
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

function CheckInlineIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.25 8.5L6.5 11.75L12.75 4.75"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GovernanceTierIcon({ tier }: { tier: "green" | "yellow" | "red" }) {
  if (tier === "green") {
    return (
      <svg
        width="12"
        height="12"
        viewBox="0 0 14 14"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="7"
          cy="7"
          r="5.5"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <path
          d="M4.6 7.1L6.2 8.7L9.5 5.3"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (tier === "yellow") {
    return (
      <svg
        width="12"
        height="12"
        viewBox="0 0 14 14"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M7 1.75L12.25 11.25H1.75L7 1.75Z"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M7 5.5V7.75M7 9.6H7.01"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M7 1.75L11.75 3.6V6.8C11.75 9.55 9.75 11.55 7 12.4C4.25 11.55 2.25 9.55 2.25 6.8V3.6L7 1.75Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M7 4.9V7.5M7 9.35H7.01"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export interface MorningGlanceHandle {
  openDecision: (
    decisionId: string,
    overrideTrigger?: HTMLButtonElement | null,
  ) => void;
}

export interface MorningGlanceProps {
  ref?: Ref<MorningGlanceHandle>;
}

export function MorningGlance({ ref }: MorningGlanceProps = {}) {
  const [chosenById, setChosenById] = useState<
    Record<string, DecisionOption | undefined>
  >({});
  const [drawerDecisionId, setDrawerDecisionId] = useState<string | null>(null);
  const [drawerSurface, setDrawerSurface] = useState<DrawerSurface>("outlook");
  const [sourceOpen, setSourceOpen] = useState(false);

  // Operational authority, escalation & intelligent policy promotion state (local & reversible)
  const [authorityMode, setAuthorityMode] =
    useState<AuthorityMode>("policy-and-matter");
  const [escalatedElena, setEscalatedElena] = useState<EscalationRecord | null>(
    null,
  );
  const [escalationFormOpen, setEscalationFormOpen] = useState(false);
  const [escalationNoteDraft, setEscalationNoteDraft] = useState("");
  const [viewingForwardedElena, setViewingForwardedElena] = useState(false);

  const [elenaPolicyState, setElenaPolicyState] =
    useState<PolicyState>("recommended");
  const [historyExpanded, setHistoryExpanded] = useState(false);
  const [ruleDetailsOpen, setRuleDetailsOpen] = useState(false);
  const [futureExampleOpen, setFutureExampleOpen] = useState(false);

  const drawerRef = useRef<HTMLElement | null>(null);
  const activeTriggerRef = useRef<HTMLButtonElement | null>(null);
  const rowButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const closeDrawer = useCallback(() => {
    setDrawerDecisionId(null);
    setDrawerSurface("outlook");
    setSourceOpen(false);
    setEscalationFormOpen(false);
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

  const elenaOpen = !chosenById["elena"];
  const drewOpen = !chosenById["drew"];
  const elenaOwnedByAttorney = Boolean(escalatedElena);

  const openAttorneyCount =
    (drewOpen ? 1 : 0) + (elenaOpen && elenaOwnedByAttorney ? 1 : 0);
  const openParalegalCount = elenaOpen && !elenaOwnedByAttorney ? 1 : 0;

  let remainingSublabel = "All Monday decisions recorded";
  if (openParalegalCount > 0 && openAttorneyCount > 0) {
    remainingSublabel = "1 fee approval · 1 attorney decision";
  } else if (openAttorneyCount === 2) {
    remainingSublabel = "2 attorney decisions · 1 escalated";
  } else if (openAttorneyCount === 1) {
    remainingSublabel =
      elenaOpen && elenaOwnedByAttorney
        ? "1 escalated attorney decision remaining"
        : "1 attorney decision remaining";
  } else if (openParalegalCount === 1) {
    remainingSublabel = "1 fee approval remaining";
  }

  const topbarNeedText =
    remaining === 1
      ? "1 needs your office today."
      : `${remaining} need your office today.`;

  const hasAnySimulationChanges =
    Object.keys(chosenById).length > 0 ||
    Boolean(escalatedElena) ||
    elenaPolicyState !== "recommended" ||
    authorityMode !== "policy-and-matter";

  const activeDrawerItem = drawerDecisionId
    ? MONDAY_MEMO.decisions.find((d) => d.id === drawerDecisionId) ?? null
    : null;
  const activeChosen = activeDrawerItem
    ? chosenById[activeDrawerItem.id]
    : undefined;

  const isElenaDrawer = activeDrawerItem?.id === "elena";
  const isForwardedView = Boolean(
    isElenaDrawer && escalatedElena && viewingForwardedElena,
  );

  const openEmailDrawer = useCallback(
    (
      decisionId: string,
      overrideTrigger?: HTMLButtonElement | null,
      source?: string,
    ) => {
      activeTriggerRef.current =
        overrideTrigger ?? rowButtonRefs.current[decisionId] ?? null;
      setSourceOpen(false);
      setEscalationFormOpen(false);
      const alreadyDecided = Boolean(chosenById[decisionId]);
      if (decisionId === "elena") {
        setViewingForwardedElena(Boolean(escalatedElena));
      } else {
        setViewingForwardedElena(false);
      }
      setDrawerSurface(alreadyDecided ? "desk" : "outlook");
      setDrawerDecisionId(decisionId);
      trackSiteEvent("glance_drilldown_opened", {
        decision_id: decisionId,
        surface: alreadyDecided
          ? "catena_decision_desk"
          : "outlook_email_drawer",
        ...(source ? { source } : {}),
        ...getFilmEngagementContext(),
      });
    },
    [chosenById, escalatedElena],
  );

  useImperativeHandle(
    ref,
    () => ({
      openDecision: (
        decisionId: string,
        overrideTrigger?: HTMLButtonElement | null,
      ) => openEmailDrawer(decisionId, overrideTrigger, "hero_try_sample_decision"),
    }),
    [openEmailDrawer],
  );

  const openDeskForAttachment = () => {
    setSourceOpen(true);
    setEscalationFormOpen(false);
    setDrawerSurface("desk");
  };

  const openDeskForEscalation = () => {
    setEscalationFormOpen(true);
    setSourceOpen(false);
    setDrawerSurface("desk");
  };

  const recordDecision = (decisionId: string, option: DecisionOption) => {
    setChosenById((prev) => ({
      ...prev,
      [decisionId]: option,
    }));
    setEscalationFormOpen(false);
    setDrawerSurface("desk");
    if (decisionId === "elena") {
      setElenaPolicyState("recommended");
      setHistoryExpanded(false);
      setRuleDetailsOpen(false);
      setFutureExampleOpen(false);
    }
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
    if (decisionId === "elena") {
      setElenaPolicyState("recommended");
      setHistoryExpanded(false);
      setRuleDetailsOpen(false);
      setFutureExampleOpen(false);
    }
  };

  const resetAllSimulation = () => {
    setChosenById({});
    setAuthorityMode("policy-and-matter");
    setEscalatedElena(null);
    setEscalationFormOpen(false);
    setEscalationNoteDraft("");
    setViewingForwardedElena(false);
    setElenaPolicyState("recommended");
    setHistoryExpanded(false);
    setRuleDetailsOpen(false);
    setFutureExampleOpen(false);
    setSourceOpen(false);
    setDrawerSurface("outlook");
  };

  const submitEscalation = () => {
    setEscalatedElena({
      note: escalationNoteDraft.trim(),
      sentAt: "Mon 7:05 AM",
    });
    setEscalationFormOpen(false);
    setViewingForwardedElena(false);
    setDrawerSurface("desk");
    trackSiteEvent("glance_decision_escalated", {
      decision_id: "elena",
      target_role: "attorney",
    });
  };

  const handleAuthorityModeChange = (mode: AuthorityMode) => {
    setAuthorityMode(mode);
    setEscalationFormOpen(false);
    if (mode === "escalate-only") {
      // Unauthorized user cannot hold an individual decision or active policy
      resetDecision("elena");
    } else if (
      mode === "matter-only" &&
      (elenaPolicyState === "reviewing" || elenaPolicyState === "active")
    ) {
      setElenaPolicyState("recommended");
      setRuleDetailsOpen(false);
      setFutureExampleOpen(false);
    } else if (
      mode === "policy-and-matter" &&
      elenaPolicyState === "proposed"
    ) {
      setElenaPolicyState("recommended");
    }
  };

  const authorityModeCaption =
    authorityMode === "policy-and-matter"
      ? "Can approve this fee and activate standing rules (after choosing $65)."
      : authorityMode === "matter-only"
        ? "Can approve this fee; standing rules must be proposed to Kate Mercer (after choosing $65)."
        : "Cannot approve above-threshold fees; must escalate to an authorized reviewer.";

  const elenaPromotion = activeDrawerItem?.policyPromotion ?? null;
  const showPolicyPromotion = Boolean(
    isElenaDrawer &&
      elenaPromotion &&
      activeChosen?.id === elenaPromotion.matchingOptionId,
  );

  // Determine whether the active viewer in #1894 has standing-rule approval authority
  const viewerCanApprovePolicy =
    isForwardedView || authorityMode === "policy-and-matter";
  const viewerCanDecideMatter =
    isForwardedView || authorityMode !== "escalate-only";

  const activeTier: "green" | "yellow" | "red" = (() => {
    if (!activeDrawerItem) return "yellow";
    if (activeDrawerItem.governanceTier === "red") return "red";
    if (isElenaDrawer && elenaPolicyState === "active") return "green";
    return "yellow";
  })();

  const activeTierLabel = (() => {
    if (activeTier === "red") return "Red · Attorney judgment";
    if (activeTier === "green") return "Green · Firm rule active";
    return "Yellow · Operational judgment";
  })();

  const activeSubject =
    isForwardedView && activeDrawerItem?.escalation
      ? activeDrawerItem.escalation.forwardedSubject
      : activeDrawerItem?.emailSubject ?? "";

  const activeSenderName = isForwardedView
    ? `${activeDrawerItem?.recipientName} via Catena`
    : activeDrawerItem?.senderName ?? "Catena";

  const activeSenderEmail = isForwardedView
    ? activeDrawerItem?.recipientEmail ?? ""
    : activeDrawerItem?.senderEmail ?? "";

  const activeRecipientDisplay =
    isForwardedView && activeDrawerItem?.escalation
      ? `${activeDrawerItem.escalation.targetName}, ${activeDrawerItem.escalation.targetRole}`
      : activeDrawerItem
        ? `${activeDrawerItem.recipientName}, ${activeDrawerItem.recipientRole}`
        : "";

  const activeRecipientEmail =
    isForwardedView && activeDrawerItem?.escalation
      ? activeDrawerItem.escalation.targetEmail
      : activeDrawerItem?.recipientEmail ?? "";

  const activeTimestamp =
    isForwardedView && escalatedElena
      ? escalatedElena.sentAt
      : activeDrawerItem?.emailTimestamp ?? "";

  const activeSsoPrincipal =
    isForwardedView && activeDrawerItem?.escalation
      ? `${activeDrawerItem.escalation.targetName}, ${activeDrawerItem.escalation.targetRole}`
      : activeDrawerItem
        ? `${activeDrawerItem.recipientName}, ${activeDrawerItem.recipientRole}`
        : "";

  const ruleAuthorizerLabel = isForwardedView
    ? elenaPromotion?.authorizedByKate ?? "Kate Mercer, Attorney"
    : elenaPromotion?.authorizedByMaya ?? "Maya Torres, Senior Paralegal";

  const sixDecisions = elenaPromotion
    ? [...elenaPromotion.priorHistory, elenaPromotion.currentHistoryEntry]
    : [];

  return (
    <>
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
          <div className="glance-ratio-main">
            <p className="glance-ratio">
              {MONDAY_MEMO.totalCasesCount} matters.{" "}
              <span className="glance-need-inline">{topbarNeedText}</span>
            </p>
            <p className="glance-ai-note">
              AI handles routine work under your firm&apos;s rules. Catena
              operators handle exceptions within their authority.
            </p>
          </div>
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
                  ? "All Monday decisions recorded."
                  : "Illustrative firm decisions routed to your staff or attorney by email."}
              </p>
            </div>
          </div>

          <div className="decision-zone">
            <div className="decision-zone-head">
              <div className="decision-zone-heading">
                <span className="decision-zone-label">
                  Decisions delivered to your inbox
                </span>
                <p className="decision-zone-sub">
                  Supporting evidence included. No additional dashboard to
                  monitor.
                </p>
              </div>
              {hasAnySimulationChanges && (
                <button
                  type="button"
                  className="text-action"
                  onClick={resetAllSimulation}
                >
                  Reset simulation
                </button>
              )}
            </div>

            <div className="decision-list">
              {MONDAY_MEMO.decisions.map((item) => {
                const chosen = chosenById[item.id];
                const isElena = item.id === "elena";
                const isEscalated = Boolean(
                  isElena && escalatedElena && !chosen,
                );
                const isRuleActive = Boolean(
                  isElena && elenaPolicyState === "active",
                );
                const isRuleProposed = Boolean(
                  isElena && elenaPolicyState === "proposed",
                );

                const rowTier: "green" | "yellow" | "red" =
                  item.governanceTier === "red"
                    ? "red"
                    : isRuleActive
                      ? "green"
                      : "yellow";

                const rowTierText =
                  rowTier === "red"
                    ? "Attorney judgment"
                    : rowTier === "green"
                      ? "Firm rule active"
                      : "Operational review";

                const ownerText =
                  isElena && escalatedElena
                    ? `Escalated to ${item.escalation?.targetName}, ${item.escalation?.targetRole}`
                    : `Routed to ${item.recipientName}, ${item.recipientRole}`;

                const buttonLabel = chosen
                  ? "Open in Decision Desk →"
                  : isEscalated
                    ? "Open forwarded email →"
                    : "Open decision in email →";

                return (
                  <div
                    key={item.id}
                    className={`decision-row ${chosen ? "is-resolved" : ""} ${
                      isEscalated ? "is-escalated" : ""
                    }`}
                  >
                    <div className="decision-main">
                      <div className="decision-meta">
                        <span className="decision-matter">{item.rowLabel}</span>
                        <span className={`gov-pill gov-pill-${rowTier}`}>
                          <GovernanceTierIcon tier={rowTier} />
                          <span>{rowTierText}</span>
                        </span>
                        <span className="decision-owner">{ownerText}</span>
                      </div>
                      <p className="decision-prompt">{item.decisionPrompt}</p>
                      <p className="decision-desc">{item.summary}</p>
                      {isEscalated && (
                        <p className="decision-escalated-note">
                          Escalated by Maya Torres · Awaiting Kate Mercer&apos;s
                          decision. Still open.
                        </p>
                      )}
                      {chosen && (
                        <div className="decision-outcome-wrap">
                          <p className="decision-outcome">{chosen.outcome}</p>
                          {isRuleActive && (
                            <span className="decision-policy-badge is-active">
                              Standing rule active (≤ $65)
                            </span>
                          )}
                          {isRuleProposed && (
                            <span className="decision-policy-badge is-proposed">
                              Rule proposed to Kate Mercer
                            </span>
                          )}
                        </div>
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
                        <span>{buttonLabel}</span>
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
              {/* 1. SURFACE CHROME BAR: STEP 1 (OUTLOOK) vs STEP 2 (CATENA DECISION DESK) */}
              {drawerSurface === "outlook" ? (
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
              ) : (
                <div className="outlook-chrome-bar is-desk-chrome">
                  <div className="outlook-brand-group">
                    <span className="desk-brand-mark" aria-hidden="true">
                      <CatenaDeskMark />
                    </span>
                    <span className="outlook-client-label">
                      Catena Decision Desk
                    </span>
                    <span className="outlook-sim-badge">Simulated</span>
                  </div>
                  <button
                    type="button"
                    className="outlook-close-btn"
                    onClick={closeDrawer}
                    aria-label="Close Catena Decision Desk"
                  >
                    &times;
                  </button>
                </div>
              )}

              {/* 2. STEP-AWARE CONTEXT & DISCREET PERMISSIONS STRIP (Outside email/decision content) */}
              <div className="outlook-sim-controls">
                {drawerSurface === "desk" && (
                  <div className="desk-session-row">
                    <button
                      type="button"
                      className="desk-back-link"
                      onClick={() => setDrawerSurface("outlook")}
                    >
                      ← Back to Outlook email
                    </button>
                    <span className="desk-sso-pill">
                      <LockSmallIcon />
                      <span>Verified via SSO · {activeSsoPrincipal}</span>
                    </span>
                  </div>
                )}

                <div className="outlook-sim-controls-top">
                  {isElenaDrawer && !isForwardedView ? (
                    <div className="outlook-authority-bar">
                      <span className="outlook-authority-label">
                        Maya&apos;s permissions:
                      </span>
                      <div
                        className="outlook-authority-group"
                        role="group"
                        aria-label="Firm-configured permission level for Maya Torres"
                      >
                        <button
                          type="button"
                          className={`outlook-auth-chip ${
                            authorityMode === "policy-and-matter"
                              ? "is-active"
                              : ""
                          }`}
                          aria-pressed={authorityMode === "policy-and-matter"}
                          onClick={() =>
                            handleAuthorityModeChange("policy-and-matter")
                          }
                        >
                          Policy + matter
                        </button>
                        <button
                          type="button"
                          className={`outlook-auth-chip ${
                            authorityMode === "matter-only" ? "is-active" : ""
                          }`}
                          aria-pressed={authorityMode === "matter-only"}
                          onClick={() =>
                            handleAuthorityModeChange("matter-only")
                          }
                        >
                          Matter only
                        </button>
                        <button
                          type="button"
                          className={`outlook-auth-chip ${
                            authorityMode === "escalate-only" ? "is-active" : ""
                          }`}
                          aria-pressed={authorityMode === "escalate-only"}
                          onClick={() =>
                            handleAuthorityModeChange("escalate-only")
                          }
                        >
                          Escalate only
                        </button>
                      </div>
                    </div>
                  ) : isElenaDrawer && isForwardedView ? (
                    <div className="outlook-authority-bar">
                      <span className="outlook-authority-label">
                        Escalated to Kate Mercer, Attorney
                      </span>
                      <button
                        type="button"
                        className="outlook-control-link"
                        onClick={() => {
                          setViewingForwardedElena(false);
                          setDrawerSurface("outlook");
                        }}
                      >
                        View Maya&apos;s email
                      </button>
                    </div>
                  ) : (
                    <div className="outlook-authority-bar">
                      <span className="outlook-authority-label">
                        Attorney-only legal judgment · Never automated
                      </span>
                    </div>
                  )}

                  {hasAnySimulationChanges && (
                    <button
                      type="button"
                      className="outlook-control-link"
                      onClick={resetAllSimulation}
                    >
                      Reset
                    </button>
                  )}
                </div>

                {isElenaDrawer && !isForwardedView && (
                  <p className="outlook-authority-caption" aria-live="polite">
                    {authorityModeCaption}
                  </p>
                )}
              </div>

              {/* ================================================================= */}
              {/* STEP 1: FLAT OUTLOOK HTML EMAIL VIEW (Inbox trigger, zero PHI in raw email) */}
              {/* ================================================================= */}
              {drawerSurface === "outlook" && (
                <div className="outlook-email-canvas">
                  <div className="outlook-message-header">
                    <div className="outlook-subject-row">
                      <h3
                        id="outlook-email-subject"
                        className="outlook-subject"
                      >
                        {activeSubject}
                      </h3>
                      <span className={`gov-pill gov-pill-${activeTier}`}>
                        <GovernanceTierIcon tier={activeTier} />
                        <span>{activeTierLabel}</span>
                      </span>
                    </div>

                    <div className="outlook-sender-row">
                      <div className="outlook-avatar" aria-hidden="true">
                        {isForwardedView ? "MT" : "C"}
                      </div>
                      <div className="outlook-sender-meta">
                        <div className="outlook-sender-top">
                          <span className="outlook-sender-name">
                            <strong>{activeSenderName}</strong>{" "}
                            <span className="outlook-sender-addr">
                              &lt;{activeSenderEmail}&gt;
                            </span>
                          </span>
                          <span className="outlook-timestamp">
                            {activeTimestamp}
                          </span>
                        </div>
                        <div className="outlook-recipient-line">
                          <span className="outlook-to-label">To:</span>{" "}
                          <span>{activeRecipientDisplay}</span>{" "}
                          <span className="outlook-recipient-addr">
                            &lt;{activeRecipientEmail}&gt;
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="outlook-body-prose">
                    {isForwardedView && escalatedElena && (
                      <div className="outlook-forward-note">
                        <div className="outlook-forward-head">
                          Forwarded by Maya Torres, Paralegal
                        </div>
                        <p>
                          {escalatedElena.note
                            ? escalatedElena.note
                            : "Flagging this Cinderbrook Neurology fee request for attorney review with the original fee notice linked below."}
                        </p>
                      </div>
                    )}

                    <p className="outlook-greeting">
                      {isForwardedView
                        ? "Hi Kate,"
                        : activeDrawerItem.emailGreeting}
                    </p>

                    {activeDrawerItem.emailParagraphs.map((para) => (
                      <p key={para} className="outlook-para">
                        {para}
                      </p>
                    ))}

                    <p className="outlook-question">
                      {activeDrawerItem.emailQuestion}
                    </p>

                    {/* PROTECTED ATTACHMENT LINK -> OPENS STEP 2 DECISION DESK */}
                    <div className="outlook-attachment-block">
                      <button
                        type="button"
                        className="outlook-attachment-chip"
                        onClick={openDeskForAttachment}
                      >
                        <span className="outlook-attach-icon">
                          <AttachmentPaperclipIcon />
                        </span>
                        <span className="outlook-attach-meta">
                          <strong>{activeDrawerItem.attachmentLabel}</strong>
                          <span className="outlook-attach-secure-hint">
                            <LockSmallIcon />
                            <span>Open in Catena Decision Desk →</span>
                          </span>
                        </span>
                      </button>
                    </div>

                    {/* EMAIL ACTION LINKS -> OPEN STEP 2 CATENA DECISION DESK */}
                    <div className="outlook-actions-block">
                      {!viewerCanDecideMatter ? (
                        <div className="outlook-limited-gate">
                          <p className="outlook-limited-note">
                            Configured firm permissions reserve prepayment
                            approvals above threshold for an authorized
                            reviewer.
                          </p>
                          <button
                            type="button"
                            className="outlook-choice-btn is-primary-choice"
                            onClick={openDeskForEscalation}
                          >
                            Escalate to attorney →
                          </button>
                        </div>
                      ) : (
                        <div className="outlook-choice-stack">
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
                                {opt.emailButtonLabel}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {isElenaDrawer &&
                        !isForwardedView &&
                        !activeChosen &&
                        !escalatedElena &&
                        viewerCanDecideMatter && (
                          <div className="outlook-escalate-row">
                            <button
                              type="button"
                              className="outlook-escalate-link"
                              onClick={openDeskForEscalation}
                            >
                              Escalate to attorney →
                            </button>
                          </div>
                        )}
                    </div>

                    {/* IF ALREADY ACTED ON, QUICK LINK BACK TO DECISION DESK */}
                    {(activeChosen || (isElenaDrawer && escalatedElena && !isForwardedView)) && (
                      <div className="outlook-desk-return-banner" role="status">
                        <span>
                          {activeChosen
                            ? activeChosen.confirmTitle
                            : "Sent to Kate Mercer for review."}
                        </span>
                        <button
                          type="button"
                          className="outlook-inline-action-link"
                          onClick={() => setDrawerSurface("desk")}
                        >
                          Open in Decision Desk →
                        </button>
                      </div>
                    )}

                    <div className="outlook-signoff">
                      <p>{activeDrawerItem.emailFollowupNote}</p>
                      {activeDrawerItem.emailScopeNote && (
                        <p className="outlook-scope-line">
                          {activeDrawerItem.emailScopeNote}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ================================================================= */}
              {/* STEP 2: CATENA DECISION DESK (Single-purpose authenticated sheet) */}
              {/* ================================================================= */}
              {drawerSurface === "desk" && (
                <div className="outlook-email-canvas is-desk-canvas">
                  <div className="desk-matter-header">
                    <div className="outlook-subject-row">
                      <div>
                        <div className="desk-matter-kicker">
                          Single-matter action sheet · No dashboard to monitor
                        </div>
                        <h3
                          id="outlook-email-subject"
                          className="outlook-subject"
                        >
                          {activeDrawerItem.rowLabel}
                        </h3>
                      </div>
                      <span className={`gov-pill gov-pill-${activeTier}`}>
                        <GovernanceTierIcon tier={activeTier} />
                        <span>{activeTierLabel}</span>
                      </span>
                    </div>
                    <p className="desk-matter-question">
                      {activeDrawerItem.decisionPrompt}
                    </p>
                  </div>

                  <div className="outlook-body-prose desk-body-prose">
                    {/* AUTHENTICATED EVIDENCE PREVIEW (HIPAA-protected inside SSO session) */}
                    <div className="desk-evidence-section">
                      <button
                        type="button"
                        className={`outlook-attachment-chip ${
                          sourceOpen ? "is-open" : ""
                        }`}
                        aria-expanded={sourceOpen}
                        aria-controls={`source-preview-${activeDrawerItem.id}`}
                        onClick={() => setSourceOpen((prev) => !prev)}
                      >
                        <span className="outlook-attach-icon">
                          <AttachmentPaperclipIcon />
                        </span>
                        <span className="outlook-attach-meta">
                          <strong>{activeDrawerItem.attachmentLabel}</strong>
                          <span>
                            {sourceOpen
                              ? "Hide protected source"
                              : "Inspect protected source"}
                          </span>
                        </span>
                      </button>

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

                    {/* DECISION ACTIONS / ESCALATION FORM / ESCALATION CONFIRMATION */}
                    {!activeChosen && (
                      <div className="outlook-actions-block">
                        {!viewerCanDecideMatter ? (
                          <div className="outlook-limited-gate">
                            <p className="outlook-limited-note">
                              Configured firm permissions reserve prepayment
                              approvals above threshold for an authorized
                              reviewer.
                            </p>
                            {!escalatedElena && !escalationFormOpen && (
                              <button
                                type="button"
                                className="outlook-choice-btn is-primary-choice"
                                onClick={() => setEscalationFormOpen(true)}
                              >
                                Escalate to attorney →
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="outlook-choice-stack">
                            {activeDrawerItem.options.map((opt, idx) => (
                              <button
                                key={opt.id}
                                type="button"
                                className={`outlook-choice-btn ${
                                  idx === 0
                                    ? "is-primary-choice"
                                    : "is-secondary-choice"
                                }`}
                                onClick={() =>
                                  recordDecision(activeDrawerItem.id, opt)
                                }
                              >
                                {opt.emailButtonLabel}
                              </button>
                            ))}
                          </div>
                        )}

                        {isElenaDrawer &&
                          !isForwardedView &&
                          !escalatedElena &&
                          viewerCanDecideMatter &&
                          !escalationFormOpen && (
                            <div className="outlook-escalate-row">
                              <button
                                type="button"
                                className="outlook-escalate-link"
                                onClick={() => setEscalationFormOpen(true)}
                              >
                                Escalate to attorney →
                              </button>
                            </div>
                          )}

                        {/* INLINE ESCALATION HANDOFF FORM */}
                        {isElenaDrawer &&
                          escalationFormOpen &&
                          activeDrawerItem.escalation && (
                            <div className="outlook-escalate-panel">
                              <div className="outlook-escalate-title">
                                Escalate for attorney review
                              </div>
                              <dl className="outlook-escalate-fields">
                                <div className="outlook-escalate-field">
                                  <dt>Send to</dt>
                                  <dd>
                                    {activeDrawerItem.escalation.targetName},{" "}
                                    {activeDrawerItem.escalation.targetRole}
                                  </dd>
                                </div>
                                <div className="outlook-escalate-field">
                                  <dt>Included</dt>
                                  <dd>
                                    {
                                      activeDrawerItem.escalation
                                        .includedSummary
                                    }
                                  </dd>
                                </div>
                              </dl>
                              <label
                                className="outlook-note-label"
                                htmlFor="escalation-note-input"
                              >
                                Optional note
                              </label>
                              <textarea
                                id="escalation-note-input"
                                className="outlook-note-input"
                                rows={2}
                                placeholder="Add context for review"
                                value={escalationNoteDraft}
                                onChange={(e) =>
                                  setEscalationNoteDraft(e.target.value)
                                }
                              />
                              <div className="outlook-inline-actions">
                                <button
                                  type="button"
                                  className="outlook-btn-compact is-primary"
                                  onClick={submitEscalation}
                                >
                                  Send for review
                                </button>
                                <button
                                  type="button"
                                  className="outlook-text-cancel"
                                  onClick={() => setEscalationFormOpen(false)}
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          )}

                        {/* ESCALATION CONFIRMATION */}
                        {isElenaDrawer &&
                          !isForwardedView &&
                          escalatedElena && (
                            <div
                              className="outlook-escalation-confirm"
                              role="status"
                              aria-live="polite"
                            >
                              <div className="outlook-confirm-head">
                                <strong>Sent to Kate Mercer for review.</strong>
                              </div>
                              <p className="outlook-confirm-body">
                                Catena will continue tracking the request while
                                awaiting her decision.
                              </p>
                              <div className="outlook-inline-links">
                                <button
                                  type="button"
                                  className="outlook-inline-action-link"
                                  onClick={() => {
                                    setViewingForwardedElena(true);
                                    setDrawerSurface("outlook");
                                  }}
                                >
                                  Inspect Kate Mercer&apos;s email in Outlook →
                                </button>
                              </div>
                            </div>
                          )}
                      </div>
                    )}

                    {/* STATE A: DECISION CONFIRMED */}
                    {activeChosen && (
                      <div
                        className="outlook-decision-confirm"
                        role="status"
                        aria-live="polite"
                      >
                        <div className="outlook-confirm-head">
                          <span className="outlook-confirm-title">
                            <CheckInlineIcon />
                            <strong>{activeChosen.confirmTitle}</strong>
                          </span>
                          <button
                            type="button"
                            className="outlook-reset-link"
                            onClick={() => resetDecision(activeDrawerItem.id)}
                          >
                            Change decision
                          </button>
                        </div>
                        <p className="outlook-confirm-body">
                          {activeChosen.confirmBody}
                        </p>
                      </div>
                    )}

                    {/* STATE B & C: INTELLIGENT POLICY PROMOTION (#1894 + $65 ONLY) */}
                    {showPolicyPromotion && elenaPromotion && (
                      <section
                        className="policy-promotion-panel"
                        aria-label="Standing firm rule recommendation"
                      >
                        {elenaPolicyState === "declined" && (
                          <div className="policy-quiet-status" role="status">
                            <p>
                              Keeping individual review. Future Cinderbrook
                              Neurology requests will continue coming to your
                              team. Your Matter #1894 approval remains valid.
                            </p>
                            <button
                              type="button"
                              className="outlook-inline-action-link"
                              onClick={() => setElenaPolicyState("recommended")}
                            >
                              Review rule suggestion again
                            </button>
                          </div>
                        )}

                        {elenaPolicyState === "revoked" && (
                          <div className="policy-quiet-status" role="status">
                            <p>
                              <strong>Firm rule revoked.</strong> Future
                              matching requests will return to your team for
                              review. Your Matter #1894 approval ($65) remains
                              valid.
                            </p>
                            <button
                              type="button"
                              className="outlook-inline-action-link"
                              onClick={() => setElenaPolicyState("reviewing")}
                            >
                              Review rule again
                            </button>
                          </div>
                        )}

                        {elenaPolicyState === "proposed" && (
                          <div className="policy-proposed-card" role="status">
                            <div className="policy-status-head">
                              <span className="gov-pill gov-pill-yellow">
                                <GovernanceTierIcon tier="yellow" />
                                <span>Pending firm policy approval</span>
                              </span>
                            </div>
                            <h4>
                              Rule proposed to{" "}
                              {elenaPromotion.policyApproverName}
                            </h4>
                            <p>
                              Your Matter #1894 approval ($65) is already
                              active. Because your configured permissions cover
                              individual matters only, Catena routed this
                              standing rule proposal to Kate Mercer for
                              authorization.
                            </p>
                            <p className="policy-proposed-note">
                              Nothing automates until an authorized firm policy
                              approver activates the rule.
                            </p>
                            <div className="outlook-inline-links">
                              <button
                                type="button"
                                className="outlook-inline-action-link"
                                onClick={() => {
                                  setAuthorityMode("policy-and-matter");
                                  setElenaPolicyState("reviewing");
                                }}
                              >
                                Switch to policy-approver view to review →
                              </button>
                            </div>
                          </div>
                        )}

                        {elenaPolicyState === "recommended" && (
                          <>
                            {/* State B: Recurring decision recognized */}
                            <div className="policy-pattern-block">
                              <div className="policy-kicker-row">
                                <span className="policy-kicker">
                                  Pattern recognized
                                </span>
                                <span className="gov-pill gov-pill-yellow">
                                  <GovernanceTierIcon tier="yellow" />
                                  <span>Yellow → Green candidate</span>
                                </span>
                              </div>
                              <h4 className="policy-pattern-headline">
                                {elenaPromotion.patternHeadline}
                              </h4>
                              <p className="policy-pattern-copy">
                                {elenaPromotion.patternSummary}
                              </p>

                              <div className="policy-history-strip">
                                <div
                                  className="policy-dots-row"
                                  aria-label="Six matching historical decisions"
                                >
                                  {sixDecisions.map((entry, idx) => (
                                    <span
                                      key={entry.matter}
                                      className={`policy-history-dot ${
                                        idx === sixDecisions.length - 1
                                          ? "is-current"
                                          : ""
                                      }`}
                                      title={`${entry.matter} · ${entry.fee} · ${entry.outcome}`}
                                    >
                                      {entry.matter}
                                    </span>
                                  ))}
                                </div>
                                <div className="policy-history-meta">
                                  <span>{elenaPromotion.historyCaption}</span>
                                  <button
                                    type="button"
                                    className="outlook-inline-action-link"
                                    aria-expanded={historyExpanded}
                                    aria-controls="elena-decision-history"
                                    onClick={() =>
                                      setHistoryExpanded((prev) => !prev)
                                    }
                                  >
                                    {historyExpanded
                                      ? "Hide history"
                                      : "Inspect 6 decisions"}
                                  </button>
                                </div>
                              </div>

                              {historyExpanded && (
                                <div
                                  id="elena-decision-history"
                                  className="policy-history-list"
                                >
                                  <div className="policy-history-list-head">
                                    Simulated matching history (5 prior +
                                    current)
                                  </div>
                                  <ul>
                                    {sixDecisions.map((entry) => (
                                      <li key={entry.matter}>
                                        <span className="ph-matter">
                                          {entry.matter}
                                        </span>
                                        <span className="ph-basis">
                                          {entry.basis} · {entry.when}
                                        </span>
                                        <span className="ph-fee">
                                          {entry.fee}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>

                            {/* State C: Suggested rule */}
                            <div className="policy-rule-block">
                              <div className="policy-rule-heading">
                                Suggested firm rule
                              </div>
                              <p className="policy-rule-lead">
                                {elenaPromotion.ruleLead}
                              </p>
                              <ul className="policy-conditions-list">
                                {elenaPromotion.conditions.map((cond) => (
                                  <li key={cond}>{cond}</li>
                                ))}
                              </ul>
                              <p className="policy-exceptions-line">
                                {elenaPromotion.exceptionsSummary}
                              </p>

                              <div className="outlook-inline-actions">
                                {viewerCanApprovePolicy ? (
                                  <button
                                    type="button"
                                    className="outlook-btn-compact is-primary"
                                    onClick={() =>
                                      setElenaPolicyState("reviewing")
                                    }
                                  >
                                    Review &amp; approve rule
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    className="outlook-btn-compact is-primary"
                                    onClick={() =>
                                      setElenaPolicyState("proposed")
                                    }
                                  >
                                    Propose rule to firm
                                  </button>
                                )}
                                <button
                                  type="button"
                                  className="outlook-text-cancel"
                                  onClick={() =>
                                    setElenaPolicyState("declined")
                                  }
                                >
                                  Keep deciding individually
                                </button>
                              </div>
                            </div>
                          </>
                        )}

                        {/* RULE REVIEW PANEL (Section 8) */}
                        {elenaPolicyState === "reviewing" && (
                          <div className="policy-review-card">
                            <div className="policy-kicker-row">
                              <span className="policy-kicker">
                                Review firm rule before activation
                              </span>
                              <span className="gov-pill gov-pill-yellow">
                                <GovernanceTierIcon tier="yellow" />
                                <span>Requires explicit authorization</span>
                              </span>
                            </div>
                            <dl className="policy-spec-grid">
                              <div>
                                <dt>Proposed rule</dt>
                                <dd>{elenaPromotion.ruleTitle}</dd>
                              </div>
                              <div>
                                <dt>Applicable provider</dt>
                                <dd>{elenaPromotion.provider}</dd>
                              </div>
                              <div>
                                <dt>Qualifying conditions</dt>
                                <dd>{elenaPromotion.conditions.join(" ")}</dd>
                              </div>
                              <div>
                                <dt>Maximum authorized fee</dt>
                                <dd>{elenaPromotion.maxFee}</dd>
                              </div>
                              <div>
                                <dt>Supporting decision history</dt>
                                <dd>
                                  6 of 6 matching decisions (#1412, #1509,
                                  #1624, #1703, #1811, #1894)
                                </dd>
                              </div>
                              <div>
                                <dt>Exceptions requiring review</dt>
                                <dd>
                                  {elenaPromotion.exceptionsList.join("; ")}
                                </dd>
                              </div>
                              <div>
                                <dt>Authorized by</dt>
                                <dd>{ruleAuthorizerLabel}</dd>
                              </div>
                            </dl>
                            <div className="outlook-inline-actions">
                              <button
                                type="button"
                                className="outlook-btn-compact is-green"
                                onClick={() => {
                                  setElenaPolicyState("active");
                                  setRuleDetailsOpen(false);
                                  setFutureExampleOpen(false);
                                  trackSiteEvent(
                                    "glance_policy_rule_activated",
                                    {
                                      decision_id: "elena",
                                    },
                                  );
                                }}
                              >
                                Approve &amp; activate rule
                              </button>
                              <button
                                type="button"
                                className="outlook-text-cancel"
                                onClick={() =>
                                  setElenaPolicyState("recommended")
                                }
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}

                        {/* ACTIVATED RULE & FUTURE EXECUTION (Sections 8 & 9) */}
                        {elenaPolicyState === "active" && (
                          <div className="policy-active-card" role="status">
                            <div className="policy-kicker-row">
                              <span className="gov-pill gov-pill-green">
                                <GovernanceTierIcon tier="green" />
                                <span>Green · Approved firm policy</span>
                              </span>
                            </div>
                            <h4 className="policy-active-title">
                              Firm rule activated
                            </h4>
                            <p className="policy-active-copy">
                              Catena will handle future matching requests
                              automatically. Requests outside these conditions
                              will continue to come to your team.
                            </p>
                            <div className="outlook-inline-links">
                              <button
                                type="button"
                                className="outlook-inline-action-link"
                                aria-expanded={ruleDetailsOpen}
                                aria-controls="active-rule-spec"
                                onClick={() =>
                                  setRuleDetailsOpen((prev) => !prev)
                                }
                              >
                                {ruleDetailsOpen ? "Hide rule" : "View rule"}
                              </button>
                              <span aria-hidden="true">·</span>
                              <button
                                type="button"
                                className="outlook-inline-action-link is-danger"
                                onClick={() => {
                                  setElenaPolicyState("revoked");
                                  setRuleDetailsOpen(false);
                                  setFutureExampleOpen(false);
                                }}
                              >
                                Revoke rule
                              </button>
                            </div>

                            {ruleDetailsOpen && (
                              <dl
                                id="active-rule-spec"
                                className="policy-spec-grid is-compact"
                              >
                                <div>
                                  <dt>Provider</dt>
                                  <dd>{elenaPromotion.provider}</dd>
                                </div>
                                <div>
                                  <dt>Conditions</dt>
                                  <dd>{elenaPromotion.conditions.join(" ")}</dd>
                                </div>
                                <div>
                                  <dt>Maximum fee</dt>
                                  <dd>{elenaPromotion.maxFee}</dd>
                                </div>
                                <div>
                                  <dt>Authorized by</dt>
                                  <dd>{ruleAuthorizerLabel}</dd>
                                </div>
                              </dl>
                            )}

                            <div className="policy-future-trigger">
                              <button
                                type="button"
                                className="outlook-future-btn"
                                aria-expanded={futureExampleOpen}
                                aria-controls="future-matching-demo"
                                onClick={() =>
                                  setFutureExampleOpen((prev) => !prev)
                                }
                              >
                                {futureExampleOpen
                                  ? "Hide future request examples"
                                  : "See how the next matching request is handled →"}
                              </button>
                            </div>

                            {futureExampleOpen && (
                              <div
                                id="future-matching-demo"
                                className="policy-future-stack"
                              >
                                {/* Matching $60 automatic Green event */}
                                <div className="future-event-card is-green">
                                  <div className="future-event-head">
                                    <div>
                                      <div className="future-event-ref">
                                        {
                                          elenaPromotion.nextMatchingRequest
                                            .matterRef
                                        }
                                      </div>
                                      <strong>
                                        {
                                          elenaPromotion.nextMatchingRequest
                                            .title
                                        }
                                      </strong>
                                    </div>
                                    <span className="gov-pill gov-pill-green">
                                      <GovernanceTierIcon tier="green" />
                                      <span>Green · Auto-handled</span>
                                    </span>
                                  </div>
                                  <ul className="future-checks-list">
                                    {elenaPromotion.nextMatchingRequest.checks.map(
                                      (check) => (
                                        <li key={check}>
                                          <span className="future-check-icon">
                                            <CheckInlineIcon />
                                          </span>
                                          <span>{check}</span>
                                        </li>
                                      ),
                                    )}
                                  </ul>
                                  <p className="future-outcome-strong">
                                    {
                                      elenaPromotion.nextMatchingRequest
                                        .headline
                                    }
                                  </p>
                                  <p className="future-outcome-sub">
                                    {elenaPromotion.nextMatchingRequest.subcopy}
                                  </p>
                                  {!ruleDetailsOpen && (
                                    <button
                                      type="button"
                                      className="outlook-inline-action-link"
                                      onClick={() => setRuleDetailsOpen(true)}
                                    >
                                      Inspect governing rule
                                    </button>
                                  )}
                                </div>

                                {/* Out-of-policy $95 Yellow exception */}
                                <div className="future-event-card is-yellow">
                                  <div className="future-event-head">
                                    <div>
                                      <div className="future-event-ref">
                                        {
                                          elenaPromotion.outOfPolicyException
                                            .matterRef
                                        }
                                      </div>
                                      <strong>
                                        {
                                          elenaPromotion.outOfPolicyException
                                            .title
                                        }
                                      </strong>
                                    </div>
                                    <span className="gov-pill gov-pill-yellow">
                                      <GovernanceTierIcon tier="yellow" />
                                      <span>Yellow · Review required</span>
                                    </span>
                                  </div>
                                  <p className="future-outcome-sub">
                                    {
                                      elenaPromotion.outOfPolicyException
                                        .detail
                                    }
                                  </p>
                                  <p className="future-outcome-routing">
                                    {
                                      elenaPromotion.outOfPolicyException
                                        .routing
                                    }
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </section>
                    )}
                  </div>
                </div>
              )}
            </aside>
          </div>,
          document.body,
        )}
    </>
  );
}
