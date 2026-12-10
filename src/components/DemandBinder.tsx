"use client";

import Link from "next/link";
import { useState, type KeyboardEvent } from "react";
import { COMMERCIAL } from "@/data/commercial";
import {
  MATTER_2048_AUGUST_28_BRIDGE,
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
  const statusText = String(item.status || "").toLowerCase();
  const isAlert =
    statusText.includes("flag") ||
    statusText.includes("held") ||
    statusText.includes("admin") ||
    statusText.includes("retrieval") ||
    (typeof item.pendingCents === "number" && item.pendingCents > 0);
  const statusColor = isAlert ? "var(--status-alert)" : "var(--status-verified)";
  const lineItem = isLineItem ? (item as MatterLineItem) : null;
  const chronItem = !isLineItem ? (item as ChronologyRow) : null;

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
                flexWrap: "wrap",
              }}
            >
              <span style={{ fontSize: "var(--text-sm)", fontWeight: 600 }}>
                {lineItem.isPendingRetrieval
                  ? "Pending Retrieval Line (Aug 10 Interim)"
                  : "Reconciled Specials Line"}
              </span>
              <span className="data-mono" style={{ color: statusColor }}>
                {lineItem.isPendingRetrieval
                  ? "$0.00 interim (Pending ED)"
                  : lineItem.pendingCents > 0
                    ? `${lineItem.amount} clinical (${lineItem.verifiedAmount} verified)`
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

        {chronItem && (
          <div className="specials-link-box">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "0.5rem",
                alignItems: "baseline",
                flexWrap: "wrap",
              }}
            >
              <span style={{ fontSize: "var(--text-sm)", fontWeight: 600 }}>
                {chronItem.date} · {chronItem.provider}
              </span>
              <span className="data-mono" style={{ color: statusColor }}>
                Service: {chronItem.serviceFormatted} · Cum.{" "}
                {chronItem.cumulativeVerifiedFormatted}
              </span>
            </div>
          </div>
        )}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "0.5rem",
            alignItems: "baseline",
            marginTop: "0.85rem",
            flexWrap: "wrap",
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
              {billOpen
                ? "Hide source excerpt & audit trail"
                : "Open source excerpt & audit trail"}
            </button>
            {billOpen && (
              <div className="supporting-bill-card">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "0.5rem",
                    alignItems: "baseline",
                    flexWrap: "wrap",
                  }}
                >
                  <strong>{lineItem.supportingBill.formType}</strong>
                  <span className="data-mono">
                    {lineItem.supportingBill.serviceWindow}
                  </span>
                </div>
                <p
                  className="muted"
                  style={{ marginTop: "0.45rem", fontSize: "var(--text-sm)" }}
                >
                  {lineItem.supportingBill.billedLines}
                </p>

                {lineItem.supportingBill.ledgerExcerpt && (
                  <div style={{ marginTop: "0.75rem", overflowX: "auto" }}>
                    <table
                      className="editorial-table"
                      style={{
                        marginTop: 0,
                        fontSize: "0.8125rem",
                      }}
                    >
                      <thead>
                        <tr>
                          <th>DOS</th>
                          <th>Code</th>
                          <th>Billed</th>
                          <th>Audit match</th>
                        </tr>
                      </thead>
                      <tbody>
                        {lineItem.supportingBill.ledgerExcerpt.map((row) => (
                          <tr key={`${row.dos}-${row.code}`}>
                            <td className="data-mono">{row.dos}</td>
                            <td className="data-mono">{row.code}</td>
                            <td className="data-mono">{row.billed}</td>
                            <td
                              style={{
                                color:
                                  row.tone === "gap"
                                    ? "var(--status-alert)"
                                    : row.tone === "admin"
                                      ? "var(--brass)"
                                      : "var(--status-verified)",
                                fontWeight: 600,
                              }}
                            >
                              {row.noteStatus}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <p
                  style={{
                    marginTop: "0.55rem",
                    fontSize: "var(--text-sm)",
                    color: statusColor,
                  }}
                >
                  {lineItem.supportingBill.auditStamp}
                </p>

                {lineItem.supportingBill.closingUpdate && (
                  <p
                    className="muted"
                    style={{
                      marginTop: "0.55rem",
                      paddingTop: "0.55rem",
                      borderTop: "1px solid var(--border-hairline)",
                      fontSize: "var(--text-sm)",
                    }}
                  >
                    <strong>Separately labeled closing update:</strong>{" "}
                    {lineItem.supportingBill.closingUpdate}
                  </p>
                )}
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
        <span className="data-mono">{item.citation}</span>
        {theme === "dark" ? (
          <Link href="/records-to-demand" className="text-link-quiet">
            Open printable brief (featured draft + companion scenarios)
          </Link>
        ) : (
          <span className="muted" style={{ fontSize: "var(--text-sm)" }}>
            Simulated Source ID verified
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
  const xStart = 58;
  const xEnd = 862;
  const totalDays = 110;
  const dayToX = (day: number) =>
    Math.round(xStart + (day / totalDays) * (xEnd - xStart));
  const centsToY = (cents: number) =>
    Math.round(206 - (cents / maxCents) * 144);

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

  // Exact interim service-date step trajectory:
  // 04/09 ($1,180) -> 04/12 ($2,175) -> 05/03 ($4,015) -> 05/08 ($4,485)
  // -> 06/11 ($6,350) -> 06/12 ($7,665) -> 07/14 ($9,205) -> 07/28 ($9,640)
  const p1x = dayToX(0);
  const p1y = centsToY(118000);
  const p2x = dayToX(3);
  const p2y = centsToY(217500);
  const p3x = dayToX(24);
  const p3y = centsToY(401500);
  const p4x = dayToX(29);
  const p4y = centsToY(448500);
  const p5x = dayToX(63);
  const p5y = centsToY(635000);
  const p6x = dayToX(64);
  const p6y = centsToY(766500);
  const p8x = dayToX(96);
  const p8y = centsToY(920500);
  const p9x = dayToX(101);
  const p9y = 172;
  const p10x = dayToX(110);
  const p10y = centsToY(964000);

  const attorneyPts = [
    `${p1x},222`,
    `${p1x},${p1y}`,
    `${p2x},${p1y}`,
    `${p2x},${p2y}`,
    `${p3x},${p2y}`,
    `${p3x},${p3y}`,
    `${p4x},${p3y}`,
    `${p4x},${p4y}`,
    `${p5x},${p4y}`,
    `${p5x},${p5y}`,
    `${p6x},${p5y}`,
    `${p6x},${p6y}`,
    `${p8x},${p6y}`,
    `${p8x},${p8y}`,
    `${p10x},${p8y}`,
    `${p10x},${p10y}`,
  ].join(" ");

  const outwardMilestones = visibleChron.filter((c) =>
    ["chron-1", "chron-2", "chron-3", "chron-6", "chron-10"].includes(c.id),
  );
  const exhibitLayout = [
    { cx: 64, labelY: 30, anchor: "start" as const, stemToY: 50 },
    { cx: 260, labelY: 106, anchor: "middle" as const, stemToY: 126 },
    { cx: 460, labelY: 66, anchor: "middle" as const, stemToY: 86 },
    { cx: 660, labelY: 168, anchor: "middle" as const, stemToY: 152 },
    { cx: 856, labelY: 24, anchor: "end" as const, stemToY: 44 },
  ];
  const exhibitNodes = outwardMilestones.map((c, idx) => {
    const slot = exhibitLayout[idx] ?? exhibitLayout[exhibitLayout.length - 1];
    return {
      ...c,
      cx: slot.cx,
      cy: centsToY(c.cumulativeVerifiedCents),
      labelY: slot.labelY,
      anchor: slot.anchor,
      stemToY: slot.stemToY,
      isSel: c.id === activeChronId,
    };
  });
  const exhibitPts = exhibitNodes.map((n) => `${n.cx},${n.cy}`).join(" ");

  const legendText = isAttorney
    ? "Proportional Apr 9 to Jul 28 service-date axis highlights verified escalation alongside 07/19 Gap 01 ($220.00 held out) and pending Lindenwood ED retrieval ($0.00 interim). Click any node to verify."
    : "Outward adjuster and mediator exhibit (August 10 interim): verified, page-cited clinical progression and cumulative specials ($9,640.00 verified; Lindenwood ED pending). Internal audit flags excluded.";

  return (
    <div className="chron-timeline-box">
      <div className="chron-timeline-head">
        <div>
          <strong>
            Visual Treatment Timeline · {MATTER_2048_BINDER.matterId} (Aug 10
            Interim)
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
          viewBox="0 0 920 258"
          role="img"
          aria-label="Sample Matter #2048 visual treatment timeline showing verified service-date milestones from April 9 to July 28"
        >
          {isAttorney ? (
            <>
              {monthTicks.map((t) => {
                const tx = dayToX(t.day);
                return (
                  <g key={t.day}>
                    <line
                      x1={tx}
                      y1={42}
                      x2={tx}
                      y2={222}
                      stroke="#E2E6EC"
                      strokeWidth="1"
                    />
                    <text
                      x={tx}
                      y={244}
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
                x1="48"
                y1="222"
                x2="872"
                y2="222"
                stroke="#BFC6CF"
                strokeWidth="1.5"
              />
              <polyline
                fill="none"
                stroke="#64748B"
                strokeWidth="2.2"
                points={attorneyPts}
              />

              {/* Node 1: 04/09 Redwood Valley EMS ($1,180 svc / $1,180 cum) */}
              <g
                className={`tl-node ${activeChronId === "chron-1" ? "is-selected" : ""}`}
                tabIndex={0}
                role="button"
                aria-label="04/09 Redwood Valley EMS $1,180 service, $1,180 cumulative"
                onClick={() => onSelectChron("chron-1")}
                onKeyDown={(e) => handleNodeKeyDown(e, "chron-1")}
              >
                <rect
                  x={p1x - 10}
                  y="6"
                  width="225"
                  height="196"
                  fill="transparent"
                />
                <line
                  x1={p1x}
                  y1={p1y}
                  x2={p1x}
                  y2="46"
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
                <text x={p1x} y="20" textAnchor="start" className="tl-node-title">
                  04/09 Redwood EMS · $1,180 svc
                </text>
                <text x={p1x} y="35" textAnchor="start" className="tl-node-meta">
                  $1,180 cum. (Lindenwood ED pending)
                </text>
              </g>

              {/* Node 2: 04/12 Alder Creek Ortho ($995 svc / $2,175 cum) */}
              <g
                className={`tl-node ${activeChronId === "chron-2" ? "is-selected" : ""}`}
                tabIndex={0}
                role="button"
                aria-label="04/12 Alder Creek Orthopedics $995 service, $2,175 cumulative"
                onClick={() => onSelectChron("chron-2")}
                onKeyDown={(e) => handleNodeKeyDown(e, "chron-2")}
              >
                <rect
                  x={p2x - 8}
                  y={p2y - 12}
                  width="225"
                  height="50"
                  fill="transparent"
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
                  y={p2y + 12}
                  textAnchor="start"
                  className="tl-node-title"
                >
                  04/12 Ortho Eval · $995 svc
                </text>
                <text
                  x={p2x + 12}
                  y={p2y + 27}
                  textAnchor="start"
                  className="tl-node-meta"
                >
                  $2,175 cum. · Ex. B-N1–N3
                </text>
              </g>

              {/* Node 3: 05/03 Clearview Lumbar MRI ($1,840 svc / $4,015 cum) */}
              <g
                className={`tl-node ${activeChronId === "chron-3" ? "is-selected" : ""}`}
                tabIndex={0}
                role="button"
                aria-label="05/03 Clearview Lumbar MRI $1,840 service, $4,015 cumulative"
                onClick={() => onSelectChron("chron-3")}
                onKeyDown={(e) => handleNodeKeyDown(e, "chron-3")}
              >
                <rect
                  x={p3x - 10}
                  y={p3y - 16}
                  width="230"
                  height="46"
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
                  05/03 Lumbar MRI · $1,840 svc
                </text>
                <text
                  x={p3x + 12}
                  y={p3y + 17}
                  textAnchor="start"
                  className="tl-node-meta"
                >
                  $4,015 cum. · Ex. C-R1 / C-B1
                </text>
              </g>

              {/* Node 6: 06/12 Facet Injections ($1,315 svc / $7,665 cum) */}
              <g
                className={`tl-node ${activeChronId === "chron-6" ? "is-selected" : ""}`}
                tabIndex={0}
                role="button"
                aria-label="06/12 Facet Injections $1,315 service, $7,665 cumulative"
                onClick={() => onSelectChron("chron-6")}
                onKeyDown={(e) => handleNodeKeyDown(e, "chron-6")}
              >
                <rect
                  x={p6x - 115}
                  y="6"
                  width="230"
                  height="98"
                  fill="transparent"
                />
                <line
                  x1={p6x}
                  y1={p6y}
                  x2={p6x}
                  y2="46"
                  stroke="#8C95A2"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
                <circle
                  cx={p6x}
                  cy={p6y}
                  r={activeChronId === "chron-6" ? 7.5 : 5.5}
                  fill={activeChronId === "chron-6" ? "#0E1116" : "#FFFFFF"}
                  stroke="#146C43"
                  strokeWidth="2.5"
                />
                <text
                  x={p6x}
                  y="20"
                  textAnchor="end"
                  className="tl-node-title"
                >
                  06/12 Facet Inj. · $1,315 svc
                </text>
                <text
                  x={p6x}
                  y="35"
                  textAnchor="end"
                  className="tl-node-meta"
                >
                  $7,665 cum. · Ex. B-N8–N9
                </text>
              </g>

              {/* Node 9: 07/19 Internal Audit Flag Gap 01 ($220 held out) */}
              <g
                className={`tl-node ${activeChronId === "chron-9" ? "is-selected" : ""}`}
                tabIndex={0}
                role="button"
                aria-label="07/19 Gap 01 $220 missing PT SOAP note"
                onClick={() => onSelectChron("chron-9")}
                onKeyDown={(e) => handleNodeKeyDown(e, "chron-9")}
              >
                <rect
                  x={p9x - 255}
                  y={p9y - 22}
                  width="270"
                  height="58"
                  fill="transparent"
                />
                <line
                  x1={p9x}
                  y1={p9y}
                  x2={p9x}
                  y2="222"
                  stroke="#B42318"
                  strokeWidth="1.5"
                />
                <polygon
                  points={`${p9x},${p9y - 8} ${p9x + 8},${p9y} ${p9x},${p9y + 8} ${p9x - 8},${p9y}`}
                  fill={activeChronId === "chron-9" ? "#0E1116" : "#B42318"}
                  stroke="#B42318"
                  strokeWidth="1.5"
                />
                <text
                  x={p9x - 14}
                  y={p9y - 2}
                  textAnchor="end"
                  className="tl-node-alert"
                >
                  07/19 Gap 01 · $220 held out
                </text>
                <text
                  x={p9x - 14}
                  y={p9y + 13}
                  textAnchor="end"
                  className="tl-node-meta"
                >
                  Missing PT SOAP · Ex. D-B1 (#BV-07)
                </text>
              </g>

              {/* Node 10: 07/28 Discharge ($435 svc / $9,640 cum verified) */}
              <g
                className={`tl-node ${activeChronId === "chron-10" ? "is-selected" : ""}`}
                tabIndex={0}
                role="button"
                aria-label="07/28 Pre-suit discharge $435 service, $9,640 cumulative verified"
                onClick={() => onSelectChron("chron-10")}
                onKeyDown={(e) => handleNodeKeyDown(e, "chron-10")}
              >
                <rect
                  x={p10x - 210}
                  y="6"
                  width="220"
                  height="72"
                  fill="transparent"
                />
                <line
                  x1={p10x}
                  y1={p10y}
                  x2={p10x}
                  y2="46"
                  stroke="#146C43"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
                <circle
                  cx={p10x}
                  cy={p10y}
                  r={activeChronId === "chron-10" ? 8 : 6}
                  fill={activeChronId === "chron-10" ? "#0E1116" : "#146C43"}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <text
                  x={p10x}
                  y="20"
                  textAnchor="end"
                  className="tl-node-title"
                >
                  07/28 Discharge · $435 svc
                </text>
                <text
                  x={p10x}
                  y="35"
                  textAnchor="end"
                  className="tl-node-meta"
                >
                  $9,640 verified · Ex. B-N12 / D-S11
                </text>
              </g>
            </>
          ) : (
            <>
              <line
                x1="58"
                y1="222"
                x2="862"
                y2="222"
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
                  aria-label={`${n.date} ${n.shortLabel} ${n.serviceFormatted} service ${n.cumulativeVerifiedFormatted} cumulative`}
                  onClick={() => onSelectChron(n.id)}
                  onKeyDown={(e) => handleNodeKeyDown(e, n.id)}
                >
                  <rect
                    x={n.anchor === "start" ? n.cx - 8 : n.anchor === "end" ? n.cx - 190 : n.cx - 95}
                    y={Math.min(n.cy, n.labelY) - 16}
                    width="198"
                    height={Math.abs(n.cy - n.labelY) + 46}
                    fill="transparent"
                  />
                  <line
                    x1={n.cx}
                    y1={n.cy}
                    x2={n.cx}
                    y2="222"
                    stroke="#E2E6EC"
                    strokeWidth="1"
                  />
                  <line
                    x1={n.cx}
                    y1={n.cy}
                    x2={n.cx}
                    y2={n.stemToY}
                    stroke="#8C95A2"
                    strokeWidth="1"
                    strokeDasharray="2 2"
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
                    y={n.labelY}
                    textAnchor={n.anchor}
                    className="tl-node-title"
                  >
                    {n.shortLabel} ({n.serviceFormatted} svc)
                  </text>
                  <text
                    x={n.cx}
                    y={n.labelY + 15}
                    textAnchor={n.anchor}
                    className="tl-node-meta"
                  >
                    {n.cumulativeVerifiedFormatted} cum. · {n.exhibit}
                  </text>
                  <text
                    x={n.cx}
                    y="244"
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
    MATTER_2048_BINDER.lineItems[3].id,
  );
  const [selectedChronId, setSelectedChronId] = useState(
    MATTER_2048_BINDER.chronology[8].id,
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
  const briarwoodLine = MATTER_2048_BINDER.lineItems.find(
    (l) => l.id === "briarwood-pt",
  );

  return (
    <div id={id} className={`binder-wrapper ${theme === "light" ? "is-light" : ""}`}>
      <div className="binder-screen-only">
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
            <div style={{ display: "grid", gap: "0.25rem" }}>
              <div>
                <strong>{MATTER_2048_BINDER.publicCaption}</strong>
              </div>
              <span className="muted" style={{ fontSize: "var(--text-sm)" }}>
                {MATTER_2048_BINDER.ownerLine} · {SAMPLE_TAG}
              </span>
            </div>
            <div>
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
                  const nextVisible =
                    mode === "exhibit"
                      ? MATTER_2048_BINDER.chronology.filter((c) => !c.internalOnly)
                      : MATTER_2048_BINDER.chronology;
                  if (!nextVisible.some((c) => c.id === selectedChronId)) {
                    setSelectedChronId(nextVisible[nextVisible.length - 1].id);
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
                    const isAlert =
                      entry.status.toLowerCase().includes("held") ||
                      entry.status.toLowerCase().includes("admin");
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
                        <span>
                          <span className="data-mono">{entry.date}</span>
                          <br />
                          <span className="data-mono muted">
                            Svc {entry.serviceFormatted}
                          </span>
                          <br />
                          <span className="data-mono" style={{ color }}>
                            Cum. {entry.cumulativeVerifiedFormatted}
                          </span>
                        </span>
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
            <>
              <div className="binder-stage-summary">
                <div>
                  <span className="data-mono muted">Raw Billed</span>
                  <div className="data-mono">
                    <strong>{MATTER_2048_BINDER.totals.raw}</strong>
                  </div>
                </div>
                <div>
                  <span className="data-mono muted">Admin Stripped</span>
                  <div className="data-mono">-{MATTER_2048_BINDER.totals.adminExcl}</div>
                </div>
                <div>
                  <span className="data-mono muted">Clinical Billed</span>
                  <div className="data-mono">
                    <strong>{MATTER_2048_BINDER.totals.billed}</strong>
                  </div>
                </div>
                <div>
                  <span className="data-mono muted">07/19 Held Out</span>
                  <div
                    className="data-mono"
                    style={{ color: "var(--status-alert)" }}
                  >
                    -{MATTER_2048_BINDER.totals.pending}
                  </div>
                </div>
                <div>
                  <span className="data-mono muted">Verified Interim (Aug 10)</span>
                  <div
                    className="data-mono"
                    style={{ color: "var(--status-verified)" }}
                  >
                    <strong>{MATTER_2048_BINDER.totals.verified}</strong>
                  </div>
                </div>
                <div>
                  <span className="data-mono muted">Lindenwood ED (Pending)</span>
                  <div className="data-mono">$0.00 interim</div>
                </div>
              </div>

              <div className="binder-grid">
                <div className="binder-table-wrap">
                  {MATTER_2048_BINDER.lineItems.map((line) => {
                    const isAlert =
                      line.pendingCents > 0 || Boolean(line.isPendingRetrieval);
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
                        <span className="data-mono">
                          {line.isPendingRetrieval
                            ? "Pending ($0.00 interim)"
                            : line.pendingCents > 0
                              ? `${line.verifiedAmount} verified (${line.amount} clinical)`
                              : line.verifiedAmount}
                        </span>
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
            </>
          )}

          {activeTab === "exhibits" && (
            <div className="binder-exhibits-split">
              <div className="binder-table-wrap">
                <div className="binder-col-title">
                  Exhibits &amp; Source IDs (Simulated Packet)
                </div>
                {MATTER_2048_BINDER.exhibits.map((ex) => {
                  const isGap =
                    ex.status.toLowerCase().includes("gap") ||
                    ex.status.toLowerCase().includes("retrieval");
                  return (
                    <div key={ex.code} className="binder-list-item">
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: "0.75rem",
                          alignItems: "baseline",
                          flexWrap: "wrap",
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
                  Explicit Gaps List &amp; Dispositions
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
      </div>

      {/* Complete Printable Matter #2048 Brief (Screen-hidden, printed in @media print) */}
      {showPrintAction && (
        <div className="print-only-binder-sections" aria-hidden="true">
          <div className="print-block">
            <p className="data-mono">{SAMPLE_TAG}</p>
            <h2>
              Sample Matter #2048 · August 10 Interim Draft &amp; Internal Audit
              Brief
            </h2>
            <p>{MATTER_2048_BINDER.publicCaption}</p>
            <p className="data-mono" style={{ marginTop: "0.4rem" }}>
              {MATTER_2048_BINDER.ownerLine} ·{" "}
              {MATTER_2048_BINDER.totals.reconciledHeadline}
            </p>
          </div>

          <div className="print-block">
            <h3>Part I · August 10 Interim Draft Letter (Outward)</h3>
            <p className="data-mono">
              {MATTER_2048_BINDER.draftLetter.letterheadFirm} ·{" "}
              {MATTER_2048_BINDER.draftLetter.reLine}
            </p>
            {MATTER_2048_BINDER.draftLetter.paragraphs.map((para) => (
              <p key={para.lead} style={{ marginTop: "0.5rem" }}>
                <strong>{para.lead}</strong>{" "}
                {para.runs.map((r) => (r.type === "cite" ? r.label : r.value)).join("")}
              </p>
            ))}
            <p style={{ marginTop: "0.5rem" }}>
              <strong>{MATTER_2048_BINDER.draftLetter.demandFigureBox.label}</strong>{" "}
              {MATTER_2048_BINDER.draftLetter.demandFigureBox.value}
            </p>
          </div>

          <div className="print-block">
            <h3>
              Part II · Specials &amp; Bill-to-Visit Reconciliation (Aug 10 Interim)
            </h3>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>Provider (Exhibit)</th>
                  <th>Raw</th>
                  <th>Admin</th>
                  <th>Clinical</th>
                  <th>Held Out</th>
                  <th>Verified $</th>
                  <th>Source Citation</th>
                </tr>
              </thead>
              <tbody>
                {MATTER_2048_BINDER.lineItems.map((line) => (
                  <tr key={line.id}>
                    <td>
                      {line.provider} ({line.exhibitCode})
                    </td>
                    <td className="data-mono">{line.rawAmount}</td>
                    <td className="data-mono">{line.adminAmount}</td>
                    <td className="data-mono">{line.amount}</td>
                    <td className="data-mono">
                      {line.pendingCents > 0 ? `-${line.pendingAmount}` : "$0.00"}
                    </td>
                    <td className="data-mono">{line.verifiedAmount}</td>
                    <td className="data-mono">{line.citation}</td>
                  </tr>
                ))}
                <tr>
                  <td>
                    <strong>TOTAL (AUG 10 INTERIM)</strong>
                  </td>
                  <td className="data-mono">
                    <strong>{MATTER_2048_BINDER.totals.raw}</strong>
                  </td>
                  <td className="data-mono">
                    <strong>-{MATTER_2048_BINDER.totals.adminExcl}</strong>
                  </td>
                  <td className="data-mono">
                    <strong>{MATTER_2048_BINDER.totals.billed}</strong>
                  </td>
                  <td className="data-mono">
                    <strong>-{MATTER_2048_BINDER.totals.pending}</strong>
                  </td>
                  <td className="data-mono">
                    <strong>{MATTER_2048_BINDER.totals.verified}</strong>
                  </td>
                  <td className="data-mono">Lindenwood ED pending ($0.00)</td>
                </tr>
              </tbody>
            </table>
          </div>

          {briarwoodLine?.supportingBill.ledgerExcerpt && (
            <div className="print-block">
              <h3>
                Briarwood PT Ledger Excerpt (Ex. D-B1 · #BV-07)
              </h3>
              <table className="editorial-table">
                <thead>
                  <tr>
                    <th>DOS</th>
                    <th>CPT / Code</th>
                    <th>Description</th>
                    <th>Billed</th>
                    <th>Audit Note</th>
                  </tr>
                </thead>
                <tbody>
                  {briarwoodLine.supportingBill.ledgerExcerpt.map((row) => (
                    <tr key={`${row.dos}-${row.code}`}>
                      <td className="data-mono">{row.dos}</td>
                      <td className="data-mono">{row.code}</td>
                      <td>{row.description}</td>
                      <td className="data-mono">{row.billed}</td>
                      <td>{row.noteStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="print-block">
            <h3>
              Page-Cited Medical Chronology (April 9 to July 28 · Aug 10 Interim)
            </h3>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Provider</th>
                  <th>Clinical Event &amp; Audit Note</th>
                  <th>Service $</th>
                  <th>Cum. Verified</th>
                  <th>Source ID</th>
                </tr>
              </thead>
              <tbody>
                {MATTER_2048_BINDER.chronology.map((c) => (
                  <tr key={c.id}>
                    <td className="data-mono">{c.date}</td>
                    <td>{c.provider}</td>
                    <td>{c.event}</td>
                    <td className="data-mono">{c.serviceFormatted}</td>
                    <td className="data-mono">{c.cumulativeVerifiedFormatted}</td>
                    <td className="data-mono">{c.citation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="print-block">
            <h3>Exhibits Index, Gaps &amp; August 28 Final PDF Bridge</h3>
            {MATTER_2048_BINDER.gaps.map((g) => (
              <p key={g.code} style={{ marginTop: "0.35rem" }}>
                <strong>
                  {g.code} · {g.title}:
                </strong>{" "}
                {g.action}
              </p>
            ))}
            <p style={{ marginTop: "0.6rem" }}>
              <strong>{MATTER_2048_AUGUST_28_BRIDGE.bridgeCopy}</strong>{" "}
              {MATTER_2048_AUGUST_28_BRIDGE.finalMathSummary}{" "}
              {MATTER_2048_AUGUST_28_BRIDGE.packetDisclosure}
            </p>
          </div>
        </div>
      )}

      {showBoundaryStrip && (
        <div className="deliverable-boundary-strip no-print">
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
