"use client";

import { useState } from "react";
import { MATTER_2048_LIFECYCLE, SAMPLE_TAG } from "@/data/sample-matters";
import { trackSiteEvent } from "@/lib/posthog";

export function CaseLifecycle({ defaultIndex = 2 }: { defaultIndex?: number }) {
  const [activeIdx, setActiveIdx] = useState(
    Math.min(Math.max(defaultIndex, 0), MATTER_2048_LIFECYCLE.length - 1),
  );

  const stage = MATTER_2048_LIFECYCLE[activeIdx];
  const toDotCls =
    stage.toNode.tone === "alert"
      ? "timeline-dot is-solid-alert"
      : stage.toNode.tone === "neutral"
        ? "timeline-dot is-solid-ink"
        : "timeline-dot is-solid-verified";

  return (
    <div className="lifecycle-grid">
      <div className="lifecycle-visual-stage">
        <div className="lifecycle-card">
          <div className="lifecycle-card-top">
            <span className="data-mono">Sample Matter #2048</span>
            <span className="muted" style={{ fontSize: "var(--text-mono)" }}>
              {stage.laneLabel}
            </span>
          </div>
          <div className="lifecycle-card-headline">{stage.cardHeadline}</div>
          <div className="lifecycle-timeline">
            <div className="timeline-node">
              <span className="timeline-dot is-hollow" aria-hidden="true" />
              <div>
                <div className="data-mono muted">{stage.fromNode.meta}</div>
                <strong>{stage.fromNode.title}</strong>
                <p
                  className="muted"
                  style={{ fontSize: "var(--text-sm)", marginTop: "0.2rem" }}
                >
                  {stage.fromNode.detail}
                </p>
              </div>
            </div>
            <div className="timeline-node">
              <span className={toDotCls} aria-hidden="true" />
              <div>
                <div className="data-mono muted">{stage.toNode.meta}</div>
                <strong>{stage.toNode.title}</strong>
                <p
                  className="muted"
                  style={{ fontSize: "var(--text-sm)", marginTop: "0.2rem" }}
                >
                  {stage.toNode.detail}
                </p>
              </div>
            </div>
          </div>
        </div>
        <p
          className="muted"
          style={{ marginTop: "0.85rem", fontSize: "var(--text-mono)" }}
        >
          {SAMPLE_TAG}
        </p>
      </div>

      <div className="lifecycle-accordion">
        {MATTER_2048_LIFECYCLE.map((s, idx) => {
          const isOpen = idx === activeIdx;
          return (
            <div
              key={s.id}
              className={`lifecycle-step ${isOpen ? "is-open" : ""}`}
            >
              <button
                type="button"
                className="lifecycle-step-btn"
                aria-expanded={isOpen}
                onClick={() => {
                  setActiveIdx(idx);
                  trackSiteEvent("lifecycle_stage_selected", { stage: s.id });
                }}
              >
                <span className="lifecycle-step-heading">
                  <span className="data-mono">{s.stepNumber}</span>
                  <span>{s.title}</span>
                </span>
                <span className="lifecycle-step-right">
                  <span
                    className="muted"
                    style={{ fontSize: "var(--text-mono)" }}
                  >
                    {s.laneLabel}
                  </span>
                  <span className="data-mono">{isOpen ? "−" : "+"}</span>
                </span>
              </button>
              {isOpen && (
                <div className="lifecycle-step-body">
                  <p>{s.description}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
