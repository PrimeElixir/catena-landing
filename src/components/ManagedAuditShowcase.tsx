"use client";

import { useState, type KeyboardEvent } from "react";
import { trackSiteEvent } from "@/lib/posthog";

type OutcomeTone = "verified" | "held" | "action";

interface AuditRow {
  readonly provider: string;
  readonly initial: string;
  readonly action: string;
  readonly outcome: string;
  readonly citation: string;
  readonly tone: OutcomeTone;
}

interface AuditScenario {
  readonly id: "billing-2048" | "continuity-2104" | "fee-1894";
  readonly tabTitle: string;
  readonly tabSub: string;
  readonly matterHeading: string;
  readonly matterMeta: string;
  readonly statusPill: string;
  readonly statusTone: OutcomeTone;
  readonly summary: string;
  readonly timelineBridge?: {
    readonly interimLabel: string;
    readonly interimDetail: string;
    readonly finalLabel: string;
    readonly finalDetail: string;
  };
  readonly rows: readonly AuditRow[];
  readonly footerSummary: string;
}

const AUDIT_SCENARIOS: readonly AuditScenario[] = [
  {
    id: "billing-2048",
    tabTitle: "Billing reconciliation · #2048",
    tabSub: "Financial accuracy & verification",
    matterHeading: "Sample Matter #2048 · MVA Bodily Injury",
    matterMeta: "Simulated sample · Attorney: Kate Mercer · Paralegal: Maya Torres",
    statusPill: "Aug 10 interim: $9,640.00 verified · $220.00 held out",
    statusTone: "held",
    summary:
      "Every billed line is checked against signed clinical records before entering specials. Non-clinical fees are stripped first, bare summaries are rejected, and unsupported visits stay out while Catena pursues missing records.",
    timelineBridge: {
      interimLabel: "August 10 interim position",
      interimDetail:
        "$9,935.00 raw less $75.00 admin fee = $9,860.00 clinical, less $220.00 held-out PT visit = $9,640.00 verified across 4 providers (Lindenwood ED pending at $0.00).",
      finalLabel: "August 28 final handoff",
      finalDetail:
        "Lindenwood Regional ED cleared August 27 (+$3,420.00, Ex. E-B1), raising verified specials from $9,640.00 to $13,060.00. The $220.00 PT gap closed August 20 under the Firm Policy Card.",
    },
    rows: [
      {
        provider: "Redwood Valley EMS",
        initial: "04/09 scene run sheet & itemized EMS bill (A0429, A0425)",
        action:
          "Verified emergency transport chart and itemized ground ambulance charges against date of loss",
        outcome: "Verified · $1,180.00",
        citation: "Ex. A-R1 / A-B1",
        tone: "verified",
      },
      {
        provider: "Alder Creek Orthopedics",
        initial: "One-line Balance Summary #BS-401 ($4,200.00, 08/02)",
        action:
          "Rejected 08/04; secured 14-line itemized extract 08/06 (CPT 99204, 99214, 64493, +64494, J3301 x 4, L0625)",
        outcome: "Verified · $4,200.00",
        citation: "Ex. B-B1",
        tone: "verified",
      },
      {
        provider: "Clearview Spine Imaging",
        initial: "05/03 Lumbar MRI (CPT 72148 TC+26) ordered 04/12",
        action:
          "Matched technical and radiologist billing lines against Alder Creek orthopedic referral",
        outcome: "Verified · $1,840.00",
        citation: "Ex. C-R1 / C-B1",
        tone: "verified",
      },
      {
        provider: "Briarwood Physical Therapy",
        initial: "$2,715.00 raw ledger ($75.00 06/18 ADMIN-NS + 12 visits)",
        action:
          "Excluded $75.00 admin fee ($2,640.00 clinical); matched 11 signed SOAP notes; held out 07/19 #BV-07 ($220.00) pending signed note",
        outcome: "$2,420.00 verified · $220.00 held out",
        citation: "Ex. D-S1 to S11",
        tone: "held",
      },
      {
        provider: "Lindenwood Regional Medical Center ED",
        initial: "04/09 emergency chart & UB-04 facility bill outstanding",
        action:
          "Re-authorized 05/20, supervisor escalation 07/21, HIM Director escalation 08/25; cleared 08/27 distinct from EMS",
        outcome: "$0.00 Aug 10 ($3,420.00 Aug 28)",
        citation: "Ex. E-R1 to R5 / E-B1",
        tone: "action",
      },
    ],
    footerSummary:
      "Aug 10 verified reconciliation: $1,180.00 + $4,200.00 + $1,840.00 + $2,420.00 = $9,640.00 · Aug 28 final (+$3,420.00 ED): $13,060.00 · Simulated sample data.",
  },
  {
    id: "continuity-2104",
    tabTitle: "Treatment continuity · #2104",
    tabSub: "Management through staff turnover",
    matterHeading: "Sample Matter #2104 · Uninsured Motorist ($100k UM)",
    matterMeta: "Simulated sample · Attorney: Kate Mercer · Paralegal: Maya Torres",
    statusPill: "Continuity preserved · Day 1 handover ready",
    statusTone: "verified",
    summary:
      "When a paralegal leaves mid-case, provider queues and policy documents stay intact in one operating record so a new hire starts Monday with every follow-up and open gap already clear.",
    rows: [
      {
        provider: "Oakridge Urgent Care",
        initial: "Discharge sheet only; no itemized bill or imaging order",
        action:
          "Retrieved full clinic chart and CMS-1500 bill; linked referral to downstream imaging",
        outcome: "Verified · $895.00",
        citation: "Clinic Note p. 2",
        tone: "verified",
      },
      {
        provider: "Pinehurst Chiropractic & Spine",
        initial: "18-day treatment gap unflagged after paralegal departure",
        action:
          "Missed written check-ins reached the Firm Policy Card limit and routed a call brief to staff; firm called client and documented return to care",
        outcome: "Gap documented before demand",
        citation: "Firm handled client call",
        tone: "held",
      },
      {
        provider: "UM Policy & Handover Packet",
        initial:
          "UM declarations and provider receipts split across a departed paralegal's inbox",
        action:
          "Consolidated verified bills, policy declarations, and open follow-ups in firm folder format",
        outcome: "Ready for new hire Day 1",
        citation: "Zero lost follow-ups",
        tone: "verified",
      },
    ],
    footerSummary:
      "Simulated sample data · Catena tracks written check-ins and provider queues; your staff handle every client phone call and written reply.",
  },
  {
    id: "fee-1894",
    tabTitle: "Provider fee approval · #1894",
    tabSub: "Cost controls & firm authority",
    matterHeading: "Sample Matter #1894 · Cinderbrook Neurology Group",
    matterMeta: "Simulated sample · Routed to Maya Torres, Paralegal",
    statusPill: "Prepayment held for firm approval",
    statusTone: "action",
    summary:
      "When a provider quote exceeds your Firm Policy Card limit, Catena checks what your office already holds, surfaces lower-cost statutory alternatives, and pauses release until your team approves.",
    rows: [
      {
        provider: "Cinderbrook Neurology Group",
        initial:
          "Invoice #CN-8821 requests $380.00 prepayment for full 2019-present historical chart (~310 pages)",
        action:
          "Confirmed accident-date-forward subset is available for $65.00 (~48 pages, statutory copy rate) before releasing payment",
        outcome: "$315.00 cost variance surfaced",
        citation: "Invoice #CN-8821 p. 1",
        tone: "held",
      },
      {
        provider: "Existing Firm File Check",
        initial: "2021 to 2023 prior lumbar clinic notes & imaging on file",
        action:
          "Verified prior lumbar records already held in your folder so your paralegal can evaluate subset vs. full chart",
        outcome: "Prior lumbar records verified",
        citation: "Firm folder check",
        tone: "verified",
      },
      {
        provider: "Firm Policy Card Gate",
        initial: "$380.00 prepayment exceeds firm authorization threshold",
        action:
          "Held submission and delivered a two-option approval ($65.00 subset vs. $380.00 full chart) with fee notice excerpt to Maya Torres",
        outcome: "Firm decides before spend",
        citation: "Request sends on approval",
        tone: "action",
      },
    ],
    footerSummary:
      "Simulated sample data · Preapproved third-party provider costs remain under your firm's authorization limits.",
  },
];

export function ManagedAuditShowcase() {
  const [activeId, setActiveId] = useState<AuditScenario["id"]>("billing-2048");
  const active =
    AUDIT_SCENARIOS.find((item) => item.id === activeId) ?? AUDIT_SCENARIOS[0];

  const selectScenario = (id: AuditScenario["id"]) => {
    if (id === activeId) return;
    setActiveId(id);
    trackSiteEvent("site_audit_scenario_selected", { scenario: id });
  };

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % AUDIT_SCENARIOS.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + AUDIT_SCENARIOS.length) % AUDIT_SCENARIOS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = AUDIT_SCENARIOS.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    const nextScenario = AUDIT_SCENARIOS[nextIndex];
    selectScenario(nextScenario.id);
    const btn = document.getElementById(`mp3-tab-${nextScenario.id}`);
    btn?.focus();
  };

  return (
    <div className="mp3-audit-shell">
      <div
        className="mp3-audit-tabs"
        role="tablist"
        aria-label="Simulated managed pre-litigation scenarios"
      >
        {AUDIT_SCENARIOS.map((scenario, idx) => {
          const isSelected = scenario.id === active.id;
          return (
            <button
              key={scenario.id}
              id={`mp3-tab-${scenario.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`mp3-panel-${scenario.id}`}
              tabIndex={isSelected ? 0 : -1}
              className={`mp3-audit-tab${isSelected ? " is-active" : ""}`}
              onClick={() => selectScenario(scenario.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
            >
              <span className="mp3-audit-tab-title">{scenario.tabTitle}</span>
              <span className="mp3-audit-tab-sub">{scenario.tabSub}</span>
            </button>
          );
        })}
      </div>

      <div
        id={`mp3-panel-${active.id}`}
        role="tabpanel"
        aria-labelledby={`mp3-tab-${active.id}`}
        className="mp3-audit-panel"
      >
        <div className="mp3-audit-panel-head">
          <div>
            <h3>{active.matterHeading}</h3>
            <p className="mp3-audit-meta">{active.matterMeta}</p>
          </div>
          <span className={`mp3-status-pill is-${active.statusTone}`}>
            {active.statusPill}
          </span>
        </div>

        <p className="mp3-audit-summary">{active.summary}</p>

        {active.timelineBridge ? (
          <div
            className="mp3-date-bridge"
            aria-label="August 10 interim position versus August 28 final handoff"
          >
            <div className="mp3-date-bridge-col is-interim">
              <span className="mp3-date-bridge-kicker">
                {active.timelineBridge.interimLabel}
              </span>
              <p>{active.timelineBridge.interimDetail}</p>
            </div>
            <div className="mp3-date-bridge-col is-final">
              <span className="mp3-date-bridge-kicker">
                {active.timelineBridge.finalLabel}
              </span>
              <p>{active.timelineBridge.finalDetail}</p>
            </div>
          </div>
        ) : null}

        <div className="mp3-table-wrap is-dark">
          <table className="mp3-data-table mp3-audit-table">
            <thead>
              <tr>
                <th scope="col">Provider / file item</th>
                <th scope="col">What arrived or came up</th>
                <th scope="col">Catena operational action</th>
                <th scope="col">Verified outcome</th>
              </tr>
            </thead>
            <tbody>
              {active.rows.map((row) => (
                <tr key={row.provider}>
                  <td data-label="Provider / file item" className="mp3-cell-strong">
                    <strong>{row.provider}</strong>
                  </td>
                  <td data-label="What arrived or came up">{row.initial}</td>
                  <td data-label="Catena operational action">{row.action}</td>
                  <td data-label="Verified outcome" className="mp3-cell-outcome">
                    <span className={`mp3-outcome-tag is-${row.tone}`}>
                      {row.outcome}
                    </span>
                    <span className="mp3-citation">{row.citation}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mp3-audit-footnote">{active.footerSummary}</p>
      </div>
    </div>
  );
}
