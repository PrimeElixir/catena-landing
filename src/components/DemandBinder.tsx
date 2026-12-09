"use client";

import Link from "next/link";
import { useState, type KeyboardEvent } from "react";
import { COMMERCIAL } from "@/data/commercial";
import {
  MATTER_2048_BINDER,
  SAMPLE_TAG,
  type ChronologyRow,
  type MatterLineItem,
} from "@/data/sample-matters";
import { trackSiteEvent } from "@/lib/posthog";

type BinderTab = "letter" | "chronology" | "specials" | "exhibits";
type TimelineMode = "attorney" | "exhibit";

const TABS: ReadonlyArray<{ id: BinderTab; label: string }> = [
  { id: "letter", label: "Draft Demand Letter" },
  { id: "chronology", label: "Page-Cited Chronology" },
  { id: "specials", label: "Specials & Bill-to-Visit Audit" },
  { id: "exhibits", label: "Exhibits & Gaps List" },
];

function VerificationPane({
  item,
  isLineItem,
  theme,
  billOpen,
  onToggleBill,
}: {
  item: MatterLineItem | ChronologyRow;
  isLineItem: boolean;
  theme: "dark" | "light";
  billOpen: boolean;
  onToggleBill: () => void;
}) {
  const isAlert =
    String(item.status || "").toLowerCase().includes("flag") ||
    (typeof item.pendingCents === "number" && item.pendingCents > 0);
  const statusColor = isAlert ? "var(--status-alert)" : "var(--status-verified)";
  const lineItem = isLineItem ? (item as MatterLineItem) : null;

  return (
    <div className="binder-citation-pane">
      <div>
        {lineItem && (
          <div className="specials-link-box">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "0.5rem",
                alignItems: "baseline",
              }}
            >
              <span style={{ fontSize: "var(--text-sm)", fontWeight: 600 }}>
                Reconciled Specials Line
              </span>
              <span className="data-mono" style={{ color: statusColor }}>
                {lineItem.pendingCents > 0
                  ? `${lineItem.amount} billed (${lineItem.verifiedAmount} verified)`
                  : lineItem.verifiedAmount}
              </span>
            </div>
            <div
              className="muted"
              style={{ fontSize: "var(--text-sm)", marginTop: "0.25rem" }}
            >
              {lineItem.provider} ·{" "}
              <span className="data-mono">{lineItem.codes}</span>
            </div>
          </div>
        )}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "0.5rem",
            alignItems: "baseline",
            marginTop: isLineItem ? "0.85rem" : "0",
          }}
        >
          <strong>{item.excerptTitle}</strong>
          <span className="data-mono" style={{ color: statusColor }}>
            {item.status}
          </span>
        </div>

        <p
          className="muted"
          style={{ marginTop: "0.5rem", fontSize: "var(--text-sm)" }}
        >
          {item.excerptBody}
        </p>

        {lineItem?.supportingBill && (
          <div style={{ marginTop: "0.85rem" }}>
            <button
              type="button"
              className="glance-drill-trigger"
              aria-expanded={billOpen}
              onClick={onToggleBill}
            >
              {billOpen ? "Hide supporting bill" : "Open supporting bill"}
            </button>
            {billOpen && (
              <div className="supporting-bill-card">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "0.5rem",
                    alignItems: "baseline",
                  }}
                >
                  <strong>{lineItem.supportingBill.formType}</strong>
                  <span className="data-mono">
                    {lineItem.supportingBill.serviceWindow}
                  </span>
                </div>
                <p
                  className="muted"
                  style={{ marginTop: "0.4rem", fontSize: "var(--text-sm)" }}
                >
                  {lineItem.supportingBill.billedLines}
                </p>
                <p
                  style={{
                    marginTop: "0.4rem",
                    fontSize: "var(--text-sm)",
                    color: statusColor,
                  }}
                >
                  {lineItem.supportingBill.auditStamp}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      <div
        style={{
          borderTop: "1px solid var(--border-hairline)",
          paddingTop: "0.85rem",
          display: "flex",
          flexWrap: "wrap",
          gap: "0.75rem",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span className="data-mono">Verified source: {item.citation}</span>
        {theme === "dark" ? (
          <Link href="/records-to-demand" className="text-link-quiet">
            Inspect full 3-matter brief
          </Link>
        ) : (
          <span className="muted" style={{ fontSize: "var(--text-sm)" }}>
            Source page verified
          </span>
        )}
      </div>
    </div>
  );
}

function VisualTreatmentTimeline({
  timelineMode,
  visibleChron,
  activeChronId,
  onToggleMode,
  onSelectChron,
}: {
  timelineMode: TimelineMode;
  visibleChron: ChronologyRow[];
  activeChronId: string;
  onToggleMode: (mode: TimelineMode) => void;
  onSelectChron: (id: string) => void;
}) {
  const isAttorney = timelineMode === "attorney";
  const maxCents = 964000;
  const xStart = 64;
  const xEnd = 860;
  const totalDays = 110;
  const dayToX = (day: number) =>
    Math.round(xStart + (day / totalDays) * (xEnd - xStart));
  const centsToY = (cents: number) => Math.round(162 - (cents / maxCents) * 108);

  const handleNodeKeyDown = (
    e: KeyboardEvent<SVGGElement>,
    chronId: string,
  ) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelectChron(chronId);
    }
  };

  const monthTicks = [
    { day: 0, label: "Apr 9" },
    { day: 22, label: "May 1" },
    { day: 53, label: "Jun 1" },
    { day: 83, label: "Jul 1" },
    { day: 110, label: "Jul 28" },
  ];

  const p1x = dayToX(0);
  const p1y = centsToY(118000);
  const p2x = dayToX(3);
  const p2y = centsToY(538000);
  const p3x = dayToX(24);
  const p3y = centsToY(722000);
  const p4xStart = dayToX(31);
  const p4xEnd = dayToX(110);
  const p4y = centsToY(964000);
  const p5x = dayToX(101);
  const p5y = 148;

  const attorneyPts = `${p1x},176 ${p1x},${p1y} ${p2x},${p1y} ${p2x},${p2y} ${p3x},${p2y} ${p3x},${p3y} ${p4xStart},${p3y} ${p4xStart},${p4y} ${p4xEnd},${p4y}`;

  const exhibitXs = [120, 345, 570, 800];
  const exhibitNodes = visibleChron.map((c, idx) => ({
    ...c,
    cx: exhibitXs[idx] ?? 800,
    cy: centsToY(c.cumulativeVerifiedCents),
    isSel: c.id === activeChronId,
  }));
  const exhibitPts = exhibitNodes.map((n) => `${n.cx},${n.cy}`).join(" ");

  const legendText = isAttorney
    ? `Proportional calendar axis highlights care spans and audit flags (${MATTER_2048_BINDER.totals.reconciledHeadline}). Click any node to inspect its source page.`
    : `Outward adjuster and mediator exhibit: verified, page-cited clinical escalation and cumulative specials (${MATTER_2048_BINDER.totals.verified} verified). Internal audit flags excluded.`;

  return (
    <div className="chron-timeline-box">
      <div className="chron-timeline-head">
        <div>
          <strong>
            Visual Treatment Timeline · {MATTER_2048_BINDER.matterId}
          </strong>
        </div>
        <div
          className="segmented-control"
          role="tablist"
          aria-label="Visual timeline audience view"
        >
          <button
            type="button"
            role="tab"
            aria-selected={isAttorney}
            onClick={() => onToggleMode("attorney")}
          >
            Attorney Readiness View
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isAttorney}
            onClick={() => onToggleMode("exhibit")}
          >
            Adjuster / Mediator Exhibit
          </button>
        </div>
      </div>

      <div className="chron-timeline-scroll">
        <svg
          className="timeline-svg"
          viewBox="0 0 920 218"
          role="img"
          aria-label="Sample Matter #2048 visual treatment timeline"
        >
          {isAttorney ? (
            <>
              {monthTicks.map((t) => {
                const tx = dayToX(t.day);
                return (
                  <g key={t.day}>
                    <line
                      x1={tx}
                      y1={22}
                      x2={tx}
                      y2={186}
                      stroke="#E2E6EC"
                      strokeWidth="1"
                    />
                    <text
                      x={tx}
                      y={206}
                      textAnchor={
                        t.day === 0 ? "start" : t.day === 110 ? "end" : "middle"
                      }
                      className="tl-axis-label"
                    >
                      {t.label}
                    </text>
                  </g>
                );
              })}
              <line
                x1="52"
                y1="186"
                x2="872"
                y2="186"
                stroke="#BFC6CF"
                strokeWidth="1.5"
              />
              <polyline
                fill="none"
                stroke="#94A0B0"
                strokeWidth="2"
                points={attorneyPts}
              />

              {/* Node 4: Metro PT 11 verified sessions span */}
              <g
                className={`tl-node ${activeChronId === "chron-4" ? "is-selected" : ""}`}
                tabIndex={0}
                role="button"
                aria-label="Metro PT 11 verified sessions May 10 to July 28"
                onClick={() => onSelectChron("chron-4")}
                onKeyDown={(e) => handleNodeKeyDown(e, "chron-4")}
              >
                <rect
                  x={p4xStart - 8}
                  y={p4y - 34}
                  width={p4xEnd - p4xStart + 16}
                  height="48"
                  fill="transparent"
                />
                <rect
                  x={p4xStart}
                  y={p4y - 7}
                  width={p4xEnd - p4xStart}
                  height="14"
                  rx="3"
                  fill={activeChronId === "chron-4" ? "#0E1116" : "#146C43"}
                  opacity={activeChronId === "chron-4" ? "1" : "0.9"}
                />
                <text
                  x={Math.round((p4xStart + p4xEnd) / 2)}
                  y={p4y - 16}
                  textAnchor="middle"
                  className="tl-node-title"
                >
                  Metro PT · 11 verified sessions ($9,640 verified · Ex. D)
                </text>
              </g>

              {/* Node 1: Grady EMS */}
              <g
                className={`tl-node ${activeChronId === "chron-1" ? "is-selected" : ""}`}
                tabIndex={0}
                role="button"
                aria-label="04/09 Grady EMS"
                onClick={() => onSelectChron("chron-1")}
                onKeyDown={(e) => handleNodeKeyDown(e, "chron-1")}
              >
                <rect
                  x={p1x - 12}
                  y="8"
                  width="185"
                  height="152"
                  fill="transparent"
                />
                <line
                  x1={p1x}
                  y1={p1y}
                  x2={p1x}
                  y2="44"
                  stroke="#8C95A2"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
                <circle
                  cx={p1x}
                  cy={p1y}
                  r={activeChronId === "chron-1" ? 7.5 : 5.5}
                  fill={activeChronId === "chron-1" ? "#0E1116" : "#FFFFFF"}
                  stroke="#0E1116"
                  strokeWidth="2"
                />
                <text
                  x={p1x}
                  y="22"
                  textAnchor="start"
                  className="tl-node-title"
                >
                  04/09 Grady EMS · $1,180
                </text>
                <text x={p1x} y="37" textAnchor="start" className="tl-node-meta">
                  Ex. A · p. 2
                </text>
              </g>

              {/* Node 3: Lumbar MRI */}
              <g
                className={`tl-node ${activeChronId === "chron-3" ? "is-selected" : ""}`}
                tabIndex={0}
                role="button"
                aria-label="05/03 Lumbar MRI"
                onClick={() => onSelectChron("chron-3")}
                onKeyDown={(e) => handleNodeKeyDown(e, "chron-3")}
              >
                <rect
                  x={p3x - 10}
                  y={p3y - 16}
                  width="200"
                  height="44"
                  fill="transparent"
                />
                <circle
                  cx={p3x}
                  cy={p3y}
                  r={activeChronId === "chron-3" ? 7.5 : 5.5}
                  fill={activeChronId === "chron-3" ? "#0E1116" : "#FFFFFF"}
                  stroke="#146C43"
                  strokeWidth="2.5"
                />
                <text
                  x={p3x + 12}
                  y={p3y + 2}
                  textAnchor="start"
                  className="tl-node-title"
                >
                  05/03 Lumbar MRI · $7,220
                </text>
                <text
                  x={p3x + 12}
                  y={p3y + 17}
                  textAnchor="start"
                  className="tl-node-meta"
                >
                  Ex. C · p. 6
                </text>
              </g>

              {/* Node 2: Peachtree Ortho */}
              <g
                className={`tl-node ${activeChronId === "chron-2" ? "is-selected" : ""}`}
                tabIndex={0}
                role="button"
                aria-label="04/12 Peachtree Orthopedics"
                onClick={() => onSelectChron("chron-2")}
                onKeyDown={(e) => handleNodeKeyDown(e, "chron-2")}
              >
                <rect
                  x={p2x - 10}
                  y={p2y - 10}
                  width="215"
                  height="62"
                  fill="transparent"
                />
                <line
                  x1={p2x}
                  y1={p2y}
                  x2={p2x}
                  y2="128"
                  stroke="#8C95A2"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
                <circle
                  cx={p2x}
                  cy={p2y}
                  r={activeChronId === "chron-2" ? 7.5 : 5.5}
                  fill={activeChronId === "chron-2" ? "#0E1116" : "#FFFFFF"}
                  stroke="#0E1116"
                  strokeWidth="2"
                />
                <text
                  x={p2x + 12}
                  y="132"
                  textAnchor="start"
                  className="tl-node-title"
                >
                  04/12 Peachtree Ortho · $5,380
                </text>
                <text
                  x={p2x + 12}
                  y="147"
                  textAnchor="start"
                  className="tl-node-meta"
                >
                  Ex. B · p. 14
                </text>
              </g>

              {/* Node 5: Internal Audit Flag */}
              <g
                className={`tl-node ${activeChronId === "chron-5" ? "is-selected" : ""}`}
                tabIndex={0}
                role="button"
                aria-label="07/19 Audit Flag missing note"
                onClick={() => onSelectChron("chron-5")}
                onKeyDown={(e) => handleNodeKeyDown(e, "chron-5")}
              >
                <rect
                  x={p5x - 245}
                  y={p5y - 22}
                  width="262"
                  height="58"
                  fill="transparent"
                />
                <line
                  x1={p5x}
                  y1={p5y}
                  x2={p5x}
                  y2="186"
                  stroke="#B42318"
                  strokeWidth="1.5"
                />
                <polygon
                  points={`${p5x},${p5y - 8} ${p5x + 8},${p5y} ${p5x},${p5y + 8} ${p5x - 8},${p5y}`}
                  fill={activeChronId === "chron-5" ? "#0E1116" : "#B42318"}
                  stroke="#B42318"
                  strokeWidth="1.5"
                />
                <text
                  x={p5x - 14}
                  y={p5y - 2}
                  textAnchor="end"
                  className="tl-node-alert"
                >
                  07/19 Gap 01 · $220.00 missing note
                </text>
                <text
                  x={p5x - 14}
                  y={p5y + 13}
                  textAnchor="end"
                  className="tl-node-meta"
                >
                  Held out of verified total · p. 9
                </text>
              </g>
            </>
          ) : (
            <>
              <line
                x1="64"
                y1="186"
                x2="860"
                y2="186"
                stroke="#BFC6CF"
                strokeWidth="1.5"
              />
              <polyline
                fill="none"
                stroke="#146C43"
                strokeWidth="2.5"
                points={exhibitPts}
              />
              {exhibitNodes.map((n) => (
                <g
                  key={n.id}
                  className={`tl-node ${n.isSel ? "is-selected" : ""}`}
                  tabIndex={0}
                  role="button"
                  aria-label={`${n.date} ${n.shortLabel}`}
                  onClick={() => onSelectChron(n.id)}
                  onKeyDown={(e) => handleNodeKeyDown(e, n.id)}
                >
                  <rect
                    x={n.cx - 86}
                    y={n.cy - 44}
                    width="172"
                    height={195 - (n.cy - 44)}
                    fill="transparent"
                  />
                  <line
                    x1={n.cx}
                    y1={n.cy}
                    x2={n.cx}
                    y2="186"
                    stroke="#D8DDE3"
                    strokeWidth="1"
                  />
                  <circle
                    cx={n.cx}
                    cy={n.cy}
                    r={n.isSel ? 7.5 : 6}
                    fill={n.isSel ? "#0E1116" : "#146C43"}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <text
                    x={n.cx}
                    y={n.cy - 32}
                    textAnchor="middle"
                    className="tl-node-title"
                  >
                    {n.shortLabel}
                  </text>
                  <text
                    x={n.cx}
                    y={n.cy - 17}
                    textAnchor="middle"
                    className="tl-node-meta"
                  >
                    {n.cumulativeVerifiedFormatted} · {n.exhibit}
                  </text>
                  <text
                    x={n.cx}
                    y="206"
                    textAnchor="middle"
                    className="tl-axis-label"
                  >
                    {n.date}
                  </text>
                </g>
              ))}
            </>
          )}
        </svg>
      </div>
      <p
        className="muted"
        style={{ marginTop: "0.6rem", fontSize: "var(--text-sm)" }}
      >
        {legendText}
      </p>
    </div>
  );
}

export function DemandBinder({
  id,
  theme = "dark",
  showBoundaryStrip = true,
  showPrintAction = false,
  showPriceLabel = true,
}: {
  id?: string;
  theme?: "dark" | "light";
  showBoundaryStrip?: boolean;
  showPrintAction?: boolean;
  showPriceLabel?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<BinderTab>("letter");
  const [timelineMode, setTimelineMode] = useState<TimelineMode>("attorney");
  const [selectedLineId, setSelectedLineId] = useState(
    MATTER_2048_BINDER.lineItems[1].id,
  );
  const [selectedChronId, setSelectedChronId] = useState(
    MATTER_2048_BINDER.chronology[2].id,
  );
  const [billOpen, setBillOpen] = useState(false);

  const activeLine =
    MATTER_2048_BINDER.lineItems.find((l) => l.id === selectedLineId) ||
    MATTER_2048_BINDER.lineItems[0];

  const visibleChron =
    timelineMode === "exhibit"
      ? MATTER_2048_BINDER.chronology.filter((c) => !c.internalOnly)
      : MATTER_2048_BINDER.chronology;

  const activeChron =
    visibleChron.find((c) => c.id === selectedChronId) ||
    visibleChron[visibleChron.length - 1];

  const metaColor =
    theme === "dark"
      ? "var(--status-verified-on-dark)"
      : "var(--status-verified)";

  const pkg = COMMERCIAL.demandPackageDeliverable;

  return (
    <div id={id} className={`binder-wrapper ${theme === "light" ? "is-light" : ""}`}>
      <div className="binder-controls">
        <div
          className="segmented-control"
          role="tablist"
          aria-label="Attorney-Ready Demand Package sections"
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={t.id === activeTab}
              onClick={() => {
                setActiveTab(t.id);
                setBillOpen(false);
                trackSiteEvent("binder_tab_selected", { tab: t.id });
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
          <div>
            <strong>
              {MATTER_2048_BINDER.matterId} · {MATTER_2048_BINDER.caseType}
            </strong>
            <span
              className="muted"
              style={{ marginLeft: "0.75rem", fontSize: "var(--text-sm)" }}
            >
              {MATTER_2048_BINDER.ownerLine} · {SAMPLE_TAG}
            </span>
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.85rem",
              alignItems: "baseline",
            }}
          >
            <span className="data-mono">
              {MATTER_2048_BINDER.totals.reconciledHeadline}
            </span>
          </div>
        </div>

        {activeTab === "letter" && (
          <div className="binder-grid">
            <div className="binder-letter-pane">
              <div className="letterhead-row">
                <div>
                  <div className="letterhead-firm">
                    {MATTER_2048_BINDER.draftLetter.letterheadFirm}
                  </div>
                  <div className="muted" style={{ fontSize: "var(--text-sm)" }}>
                    {MATTER_2048_BINDER.draftLetter.letterheadSub}
                  </div>
                </div>
                <span className="data-mono muted">
                  {MATTER_2048_BINDER.matterId}
                </span>
              </div>
              <div className="letter-re-line data-mono">
                {MATTER_2048_BINDER.draftLetter.reLine}
              </div>
              <div className="letter-prose">
                {MATTER_2048_BINDER.draftLetter.paragraphs.map((para) => (
                  <p key={para.lead} className="letter-paragraph">
                    <strong>{para.lead}</strong>{" "}
                    {para.runs.map((run, idx) =>
                      run.type === "cite" ? (
                        <button
                          key={`${run.lineId}-${idx}`}
                          type="button"
                          className={`inline-cite-btn ${run.lineId === activeLine.id ? "is-active" : ""}`}
                          onClick={() => {
                            setSelectedLineId(run.lineId);
                            setBillOpen(false);
                            trackSiteEvent("binder_citation_inspected", {
                              provider: run.lineId,
                              source: "letter",
                            });
                          }}
                        >
                          {run.label}
                        </button>
                      ) : (
                        <span key={idx}>{run.value}</span>
                      ),
                    )}
                  </p>
                ))}
              </div>
              <div className="demand-figure-lock">
                <span className="data-mono muted">
                  {MATTER_2048_BINDER.draftLetter.demandFigureBox.label}
                </span>
                <strong>
                  {MATTER_2048_BINDER.draftLetter.demandFigureBox.value}
                </strong>
              </div>
            </div>

            <VerificationPane
              item={activeLine}
              isLineItem
              theme={theme}
              billOpen={billOpen}
              onToggleBill={() => {
                setBillOpen((prev) => {
                  const next = !prev;
                  trackSiteEvent("binder_supporting_bill_toggled", {
                    open: next,
                    provider: selectedLineId,
                  });
                  return next;
                });
              }}
            />
          </div>
        )}

        {activeTab === "chronology" && (
          <>
            <VisualTreatmentTimeline
              timelineMode={timelineMode}
              visibleChron={visibleChron}
              activeChronId={activeChron.id}
              onToggleMode={(mode) => {
                setTimelineMode(mode);
                if (mode === "exhibit" && selectedChronId === "chron-5") {
                  setSelectedChronId("chron-4");
                }
                trackSiteEvent("timeline_view_toggled", { mode });
              }}
              onSelectChron={(chronId) => {
                setSelectedChronId(chronId);
                setBillOpen(false);
                trackSiteEvent("timeline_node_selected", {
                  entry: chronId,
                  mode: timelineMode,
                });
              }}
            />

            <div
              className="binder-grid"
              style={{ borderTop: "1px solid var(--border-hairline)" }}
            >
              <div className="binder-table-wrap">
                {visibleChron.map((entry) => {
                  const isAlert = entry.status.toLowerCase().includes("flag");
                  const color = isAlert
                    ? "var(--status-alert)"
                    : "var(--status-verified)";
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      className="binder-row-btn binder-chron-btn"
                      aria-pressed={entry.id === activeChron.id}
                      onClick={() => {
                        setSelectedChronId(entry.id);
                        setBillOpen(false);
                        trackSiteEvent("binder_chronology_inspected", {
                          entry: entry.id,
                        });
                      }}
                    >
                      <span className="data-mono">{entry.date}</span>
                      <span>
                        <strong>{entry.provider}</strong>
                        <br />
                        <span
                          className="muted"
                          style={{ fontSize: "var(--text-sm)" }}
                        >
                          {entry.event}
                        </span>
                      </span>
                      <span className="data-mono" style={{ color }}>
                        {entry.citation}
                      </span>
                    </button>
                  );
                })}
              </div>

              <VerificationPane
                item={activeChron}
                isLineItem={false}
                theme={theme}
                billOpen={billOpen}
                onToggleBill={() => {}}
              />
            </div>
          </>
        )}

        {activeTab === "specials" && (
          <div className="binder-grid">
            <div className="binder-table-wrap">
              {MATTER_2048_BINDER.lineItems.map((line) => {
                const isAlert = line.pendingCents > 0;
                const color = isAlert
                  ? "var(--status-alert)"
                  : "var(--status-verified)";
                return (
                  <button
                    key={line.id}
                    type="button"
                    className="binder-row-btn"
                    aria-pressed={line.id === activeLine.id}
                    onClick={() => {
                      setSelectedLineId(line.id);
                      setBillOpen(false);
                      trackSiteEvent("binder_citation_inspected", {
                        provider: line.id,
                        source: "specials",
                      });
                    }}
                  >
                    <span>
                      <strong>{line.provider}</strong>
                      <br />
                      <span className="data-mono muted">{line.codes}</span>
                    </span>
                    <span className="data-mono">{line.amount}</span>
                    <span className="data-mono" style={{ color }}>
                      {line.citation}
                    </span>
                  </button>
                );
              })}
            </div>

            <VerificationPane
              item={activeLine}
              isLineItem
              theme={theme}
              billOpen={billOpen}
              onToggleBill={() => {
                setBillOpen((prev) => {
                  const next = !prev;
                  trackSiteEvent("binder_supporting_bill_toggled", {
                    open: next,
                    provider: selectedLineId,
                  });
                  return next;
                });
              }}
            />
          </div>
        )}

        {activeTab === "exhibits" && (
          <div className="binder-exhibits-split">
            <div className="binder-table-wrap">
              <div className="binder-col-title">Exhibits Index</div>
              {MATTER_2048_BINDER.exhibits.map((ex) => {
                const isGap = ex.status.toLowerCase().includes("flagged");
                return (
                  <div key={ex.code} className="binder-list-item">
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: "0.75rem",
                        alignItems: "baseline",
                      }}
                    >
                      <span className="data-mono">
                        {ex.code} · {ex.pages}
                      </span>
                      <span
                        className="data-mono"
                        style={{
                          color: isGap
                            ? "var(--status-alert)"
                            : "var(--status-verified)",
                        }}
                      >
                        {ex.status}
                      </span>
                    </div>
                    <div style={{ marginTop: "0.25rem" }}>
                      <strong>{ex.title}</strong>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ backgroundColor: "var(--bg-paper)" }}>
              <div className="binder-col-title">
                Explicit Gaps List (Open prior to send)
              </div>
              {MATTER_2048_BINDER.gaps.map((gap) => (
                <div key={gap.code} className="binder-list-item">
                  <div
                    className="data-mono"
                    style={{ color: "var(--status-alert)" }}
                  >
                    {gap.code}
                  </div>
                  <div style={{ marginTop: "0.2rem" }}>
                    <strong>{gap.title}</strong>
                  </div>
                  <p
                    className="muted"
                    style={{ marginTop: "0.2rem", fontSize: "var(--text-sm)" }}
                  >
                    {gap.action}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className={`binder-below-bar ${theme === "light" ? "is-light" : ""}`}>
        <p style={{ fontSize: "var(--text-sm)" }}>{pkg.draftingToolAlternative}</p>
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

      {showBoundaryStrip && (
        <div className="deliverable-boundary-strip">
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
