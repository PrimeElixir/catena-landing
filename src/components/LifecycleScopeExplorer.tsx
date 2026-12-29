"use client";

import { useRef, useState } from "react";
import { trackSiteEvent } from "@/lib/posthog";

export type LifecycleTier = "pre" | "core" | "post";

export interface LifecycleStage {
  id: string;
  num: string;
  name: string;
  shortLines: readonly [string, string];
  tier: LifecycleTier;
  status: "Included" | "Add-on";
  arrangedSeparately: boolean;
  mobileTag: string;
  eyebrow: string;
  situation: string;
  response: string;
  catenaBullets: readonly string[];
  firmBullets: readonly string[];
  commercialNote: string;
}

export const LIFECYCLE_STAGES: readonly LifecycleStage[] = [
  {
    id: "case-assessment",
    num: "01",
    name: "Case Assessment",
    shortLines: ["Case", "assessment"],
    tier: "pre",
    status: "Add-on",
    arrangedSeparately: false,
    mobileTag: "Add-on",
    eyebrow: "Example · Case Assessment",
    situation: "A new collision case came in. Should you take it?",
    response:
      "We request the crash report, review available coverage information and organize the intake file with draft limitation dates so your attorney can decide whether to accept the case.",
    catenaBullets: [
      "Request police crash reports and follow up until received",
      "Review available coverage information and flag open policy details",
      "Prepare intake materials and draft limitation dates for counsel to confirm",
    ],
    firmBullets: [
      "Evaluate liability, damages and coverage viability",
      "Confirm all limitation and notice dates",
      "Decide whether to sign or decline the matter",
    ],
    commercialNote:
      "Add-on service before claim opening, priced per assessed matter.",
  },
  {
    id: "claim-opening-treatment",
    num: "02",
    name: "Claim Opening & Treatment",
    shortLines: ["Claim opening", "& treatment"],
    tier: "core",
    status: "Included",
    arrangedSeparately: false,
    mobileTag: "Included",
    eyebrow: "Example · Claim Opening & Treatment",
    situation: "The client stopped going to PT. What happened?",
    response:
      "After opening claims and submitting letters of representation under firm authority, we follow care through approved written check-ins linked to secure forms. If a client goes quiet or asks a question, check-ins pause and your staff gets a call brief.",
    catenaBullets: [
      "Open claims and submit letters of representation under firm authority",
      "Run firm-approved zero-PHI written check-ins linked to secure forms",
      "Pause immediately on client questions or missed-check-in limits and route a call brief",
    ],
    firmBullets: [
      "Set representation authority and approve written check-in templates",
      "Place every personal client call and answer medical or legal questions",
      "Direct treatment or case-strategy decisions",
    ],
    commercialNote: "Included in the five-matter founding engagement.",
  },
  {
    id: "records-bill-verification",
    num: "03",
    name: "Records & Bill Verification",
    shortLines: ["Records &", "bill verification"],
    tier: "core",
    status: "Included",
    arrangedSeparately: false,
    mobileTag: "Included",
    eyebrow: "Example · Records & Bill Verification",
    situation: "The records arrived. Why don't the bills match the notes?",
    response:
      "We follow up with the provider until the missing records and itemized bill arrive, reconcile every charge against signed treatment notes and log every open gap.",
    catenaBullets: [
      "Pursue missing clinical records and itemized bills, rejecting bare balance summaries",
      "Reconcile incoming charges line-by-line against signed treatment notes",
      "Strip non-clinical fees and log every open gap and follow-up attempt",
    ],
    firmBullets: [
      "Decide how to handle disputed charges or provider refusals",
      "Weigh evidentiary gaps when evaluating the claim",
      "Direct any formal record escalations or subpoenas",
    ],
    commercialNote: "Included in the five-matter founding engagement.",
  },
  {
    id: "attorney-ready-demand",
    num: "04",
    name: "Attorney-Ready Demand",
    shortLines: ["Attorney-ready", "demand"],
    tier: "core",
    status: "Included",
    arrangedSeparately: false,
    mobileTag: "Included",
    eyebrow: "Example · Attorney-Ready Demand",
    situation: "Treatment is done. What's holding up the demand?",
    response:
      "Using verified material and counsel's cutoff, we prepare a cited draft in your firm's format, or a reconciled packet for your drafting tool, with every open item flagged upfront.",
    catenaBullets: [
      "Prepare a cited draft in your firm's format or a reconciled packet for your drafting tool",
      "Deliver chronology, visual treatment timeline, reconciled expenses and indexed exhibits",
      "Surface an explicit list of open items prior to handover",
    ],
    firmBullets: [
      "Set valuation and the demand figure",
      "Edit and approve legal arguments and narrative framing",
      "Approve the final letter and send it to the carrier",
    ],
    commercialNote:
      "Included in the five-matter founding engagement, ending at accepted handover.",
  },
  {
    id: "demand-followup-offers",
    num: "05",
    name: "Demand Follow-Up & Offers",
    shortLines: ["Demand follow-up", "& offers"],
    tier: "post",
    status: "Add-on",
    arrangedSeparately: true,
    mobileTag: "Separate add-on",
    eyebrow: "Example · Demand Follow-Up & Offers",
    situation: "The demand went out. Has the adjuster confirmed receipt?",
    response:
      "We confirm the carrier has the demand, send approved missing documents and track the response deadline. Each offer reaches counsel with its terms, offer history and what the client would net.",
    catenaBullets: [
      "Confirm carrier receipt and track adjuster response deadlines",
      "Send supplemental documents strictly after firm approval",
      "Present each incoming offer with terms, offer history and estimated client net",
    ],
    firmBullets: [
      "Approve any supplemental documents released to the adjuster",
      "Lead all negotiation and counter-demands",
      "Advise the client, who decides whether to settle",
    ],
    commercialNote:
      "Add-on arranged separately under its own agreement and start date; your firm defines which matters it covers.",
  },
  {
    id: "liens-closing",
    num: "06",
    name: "Liens & Closing",
    shortLines: ["Liens &", "closing"],
    tier: "post",
    status: "Add-on",
    arrangedSeparately: true,
    mobileTag: "Separate add-on",
    eyebrow: "Example · Liens & Closing",
    situation: "The case settled. What's holding up closing?",
    response:
      "We chase written balances and final payoff letters from every provider and lienholder in scope, package reduction requests for counsel to send and draft a source-tied closing statement.",
    catenaBullets: [
      "Request and pursue current written balances and final payoff letters until answered",
      "Package reduction requests ready for your attorney to send",
      "Draft the closing statement with every deduction tied to its written source",
    ],
    firmBullets: [
      "Send reduction requests and approve final lien compromises",
      "Handle settlement releases and client sign-off",
      "Control trust-account funds and disbursement",
    ],
    commercialNote:
      "Add-on arranged separately under its own agreement and start date; your firm defines which matters it covers.",
  },
] as const;

const DEFAULT_STAGE_INDEX = 2; // 03 · Records & Bill Verification

export function LifecycleScopeExplorer() {
  const [activeIndex, setActiveIndex] = useState<number>(DEFAULT_STAGE_INDEX);
  const [fullScopeOpen, setFullScopeOpen] = useState<boolean>(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const stage = LIFECYCLE_STAGES[activeIndex];
  const caretLeft = `calc(${((activeIndex + 0.5) / LIFECYCLE_STAGES.length) * 100}%)`;

  function selectStage(index: number, focusTab = false) {
    const nextStage = LIFECYCLE_STAGES[index];
    setActiveIndex(index);
    setFullScopeOpen(false);
    trackSiteEvent("lifecycle_stage_selected", { stage: nextStage.id });
    if (focusTab) {
      tabRefs.current[index]?.focus();
    }
  }

  function handleTabKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      selectStage((activeIndex + 1) % LIFECYCLE_STAGES.length, true);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      selectStage(
        (activeIndex - 1 + LIFECYCLE_STAGES.length) % LIFECYCLE_STAGES.length,
        true,
      );
    } else if (event.key === "Home") {
      event.preventDefault();
      selectStage(0, true);
    } else if (event.key === "End") {
      event.preventDefault();
      selectStage(LIFECYCLE_STAGES.length - 1, true);
    }
  }

  return (
    <div
      className="lifecycle-explorer"
      aria-label="Catena six-stage pre-litigation lifecycle and service scope"
    >
      {/* Desktop Case-Phase Headings + Quiet Commercial Subtitles */}
      <div className="lifecycle-phases" aria-hidden="true">
        <div className="lifecycle-phase-group is-pre">
          <span className="lifecycle-phase-title">Before you accept</span>
          <span className="lifecycle-phase-sub">Add-on</span>
        </div>

        <div className="lifecycle-phase-group is-core">
          <div className="lifecycle-phase-head">
            <span className="lifecycle-phase-rule" />
            <span className="lifecycle-phase-title">Claim through demand</span>
            <span className="lifecycle-phase-rule" />
          </div>
          <span className="lifecycle-phase-sub">
            Included for five matters · ends at accepted handover
          </span>
        </div>

        <div className="lifecycle-phase-group is-post">
          <div className="lifecycle-phase-head">
            <span className="lifecycle-phase-rule" />
            <span className="lifecycle-phase-title">After the demand</span>
            <span className="lifecycle-phase-rule" />
          </div>
          <span className="lifecycle-phase-sub">
            Add-on · arranged separately
          </span>
        </div>
      </div>

      {/* Interactive 6-Stage Stepper Track */}
      <div
        className="lifecycle-track-wrap"
        role="tablist"
        aria-label="Pre-litigation lifecycle stages"
        onKeyDown={handleTabKeyDown}
      >
        <div className="lifecycle-track-rail" aria-hidden="true">
          <span className="lifecycle-rail-seg is-pre" />
          <span className="lifecycle-rail-seg is-core" />
          <span className="lifecycle-rail-seg is-post" />
        </div>

        <div className="lifecycle-tabs-grid">
          {LIFECYCLE_STAGES.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                id={`lifecycle-tab-${item.id}`}
                aria-selected={isActive}
                aria-controls="lifecycle-spotlight-panel"
                tabIndex={isActive ? 0 : -1}
                className={`lifecycle-stage-tab is-${item.tier}${
                  isActive ? " is-active" : ""
                }`}
                onClick={() => selectStage(idx)}
              >
                <span className="lifecycle-mobile-tag">{item.mobileTag}</span>
                <span className="lifecycle-stage-circle">{item.num}</span>
                <span className="lifecycle-stage-label">
                  {item.shortLines[0]}
                  <br />
                  {item.shortLines[1]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dark Navy Focal Example Panel */}
      <div className="lifecycle-panel-anchor">
        <div
          className="lifecycle-panel-caret"
          style={{ left: caretLeft }}
          aria-hidden="true"
        />

        <div
          id="lifecycle-spotlight-panel"
          role="tabpanel"
          aria-labelledby={`lifecycle-tab-${stage.id}`}
          className={`lifecycle-spotlight-panel is-${stage.tier}`}
        >
          <div className="lifecycle-panel-eyebrow">{stage.eyebrow}</div>

          <div key={stage.id} className="lifecycle-panel-copy">
            <h3 className="lifecycle-panel-situation">{stage.situation}</h3>
            <p className="lifecycle-panel-response">{stage.response}</p>
          </div>

          <div className="lifecycle-scope-disclosure">
            <button
              type="button"
              className="lifecycle-scope-toggle"
              aria-expanded={fullScopeOpen}
              aria-controls="lifecycle-full-scope-body"
              onClick={() => {
                const next = !fullScopeOpen;
                setFullScopeOpen(next);
                trackSiteEvent("lifecycle_full_scope_toggled", {
                  stage: stage.id,
                  open: next,
                });
              }}
            >
              <span>{fullScopeOpen ? "Hide full scope" : "Full scope"}</span>
              <span aria-hidden="true">{fullScopeOpen ? "−" : "+"}</span>
            </button>

            {fullScopeOpen && (
              <div
                id="lifecycle-full-scope-body"
                className="lifecycle-scope-details"
              >
                <div className="lifecycle-scope-columns">
                  <div className="lifecycle-scope-col">
                    <div className="lifecycle-scope-col-head">
                      What Catena carries
                    </div>
                    <ul className="lifecycle-scope-list">
                      {stage.catenaBullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="lifecycle-scope-col is-firm">
                    <div className="lifecycle-scope-col-head">
                      Where your firm stays in control
                    </div>
                    <ul className="lifecycle-scope-list">
                      {stage.firmBullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <p className="lifecycle-commercial-note">
                  {stage.commercialNote}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
