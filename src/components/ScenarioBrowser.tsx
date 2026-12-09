"use client";

import { useState } from "react";
import { BRIEF_SCENARIOS, SAMPLE_TAG } from "@/data/sample-matters";
import { trackSiteEvent } from "@/lib/posthog";

export function ScenarioBrowser() {
  const [activeIndex, setActiveIndex] = useState(0);
  const s = BRIEF_SCENARIOS[activeIndex];

  return (
    <div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          gap: "1rem",
          alignItems: "center",
        }}
      >
        <div
          className="segmented-control"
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
        <span
          className="data-mono"
          style={{ color: "var(--emerald-on-dark)" }}
        >
          {s.readinessState}
        </span>
      </div>

      <div className="binder-sheet" style={{ marginTop: "1.5rem" }}>
        <div className="binder-sheet-header">
          <div>
            <strong>
              {s.matterId} · {s.caseType}
            </strong>
            <span
              className="muted"
              style={{ marginLeft: "0.75rem", fontSize: "var(--text-sm)" }}
            >
              Matter owner: {s.matterOwner}
            </span>
          </div>
          <span className="glance-sample-note">{SAMPLE_TAG}</span>
        </div>

        <div style={{ padding: "1.5rem 1.75rem" }}>
          <p>{s.summary}</p>
          <table className="editorial-table" style={{ marginTop: "1.25rem" }}>
            <thead>
              <tr>
                <th>Provider / Gate</th>
                <th>Initial folder state</th>
                <th>Catena audit action</th>
                <th>Verified outcome</th>
              </tr>
            </thead>
            <tbody>
              {s.checks.map((c) => (
                <tr key={c.provider}>
                  <td>
                    <strong>{c.provider}</strong>
                  </td>
                  <td className="muted" style={{ fontSize: "var(--text-sm)" }}>
                    {c.initial}
                  </td>
                  <td style={{ fontSize: "var(--text-sm)" }}>{c.action}</td>
                  <td
                    className="data-mono"
                    style={{ color: "var(--emerald)" }}
                  >
                    {c.result}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
