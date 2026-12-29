"use client";

import { useState } from "react";
import { BRIEF_SCENARIOS, SAMPLE_TAG } from "@/data/sample-matters";
import { trackSiteEvent } from "@/lib/posthog";

export function ScenarioBrowser() {
  const [activeIndex, setActiveIndex] = useState(0);
  const s = BRIEF_SCENARIOS[activeIndex];

  return (
    <div className="scenario-browser-v2">
      <div className="scenario-toolbar">
        <div
          className="segmented-control scenario-tabs"
          role="tablist"
          aria-label="Sample scenario selector"
        >
          {BRIEF_SCENARIOS.map((sc, idx) => (
            <button
              key={sc.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              onClick={() => {
                setActiveIndex(idx);
                trackSiteEvent("brief_scenario_selected", { scenario: sc.id });
              }}
            >
              {sc.tabLabel}
            </button>
          ))}
        </div>
        <span className="scenario-readiness">{s.readinessState}</span>
      </div>

      <div className="subpage-doc-sheet scenario-sheet">
        <div className="subpage-doc-topbar">
          <div className="subpage-doc-title-group">
            <strong className="subpage-doc-title">
              {s.matterId} · {s.caseType}
            </strong>
            <span className="subpage-doc-sim">
              Matter owner: {s.matterOwner} · {SAMPLE_TAG}
            </span>
          </div>
          <span className="subpage-doc-tag">Simulated</span>
        </div>

        <div className="subpage-doc-body">
          <p className="scenario-summary">{s.summary}</p>
          <table className="subpage-ledger-table">
            <thead>
              <tr>
                <th>Provider / Gate</th>
                <th>Initial folder state</th>
                <th>Catena audit action</th>
                <th>Verified outcome</th>
              </tr>
            </thead>
            <tbody>
              {s.checks.map((c) => {
                const isHeld = /held out|\$0\.00/i.test(c.result);
                return (
                  <tr key={c.provider}>
                    <td data-label="Provider / Gate">
                      <strong className="subpage-ledger-id">{c.provider}</strong>
                    </td>
                    <td data-label="Initial state" className="subpage-ledger-muted">
                      {c.initial}
                    </td>
                    <td data-label="Catena audit" className="subpage-ledger-desc">
                      {c.action}
                    </td>
                    <td
                      data-label="Verified outcome"
                      className={`subpage-ledger-status ${isHeld ? "is-alert" : "is-verified"}`}
                    >
                      {c.result}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
