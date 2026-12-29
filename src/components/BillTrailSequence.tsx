"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ProofDrawerTab } from "@/components/proof/ProofDrawer";
import { ALDER_CREEK_14_LINES } from "@/data/sample-matters";
import { trackSiteEvent } from "@/lib/posthog";

type TrailPhase =
  | "resting"
  | "s1_arrive"
  | "s1_reject"
  | "s1_handoff"
  | "s2_itemize"
  | "s2_handoff"
  | "s3_cite";

interface BillTrailSequenceProps {
  onOpenProof: (
    tab: ProofDrawerTab,
    focusTarget: string | null,
    ctaSource: string,
  ) => void;
}

const VISIBLE_LEDGER_ROWS = 4;
const LEDGER_ROW_HEIGHT_PX = 26;

function formatUsdFromCents(cents: number): string {
  return `$${(cents / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function BillTrailSequence({ onOpenProof }: BillTrailSequenceProps) {
  const [phase, setPhase] = useState<TrailPhase>("resting");
  const [matchedLines, setMatchedLines] = useState<number>(14);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hasPlayedRef = useRef<boolean>(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const settleResting = useCallback(() => {
    clearTimers();
    setPhase("resting");
    setMatchedLines(14);
  }, [clearTimers]);

  const startAnimation = useCallback(() => {
    clearTimers();
    setPhase("s1_arrive");
    setMatchedLines(0);

    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms);
      timersRef.current.push(id);
    };

    // Beat 1: strike through $4,200 and turn flags red (0.95s)
    schedule(() => {
      setPhase("s1_reject");
    }, 950);

    // Handoff 1 -> 2: sweep teal connector into itemized extract (2.35s)
    schedule(() => {
      setPhase("s1_handoff");
    }, 2350);

    // Beat 2: unfold 14 lines ticking 1..14 with running total (2.8s -> 5.6s)
    schedule(() => {
      setPhase("s2_itemize");
      setMatchedLines(1);
    }, 2800);

    for (let step = 2; step <= 14; step += 1) {
      schedule(() => {
        setMatchedLines(step);
      }, 2800 + (step - 1) * 210);
    }

    // Handoff 2 -> 3: sweep indigo connector into cited draft (5.85s)
    schedule(() => {
      setPhase("s2_handoff");
    }, 5850);

    // Beat 3: verified total lands into the letter sentence as source chip (6.3s)
    schedule(() => {
      setPhase("s3_cite");
    }, 6300);

    // Rest on finished static 3 panels (9.1s)
    schedule(() => {
      setPhase("resting");
      setMatchedLines(14);
    }, 9100);
  }, [clearTimers]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      Boolean(
        window.matchMedia &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      );
    if (prefersReduced) {
      return;
    }

    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!hasPlayedRef.current && entries.some((entry) => entry.isIntersecting)) {
          hasPlayedRef.current = true;
          startAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.18 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      clearTimers();
    };
  }, [clearTimers, startAnimation]);

  const isPlaying = phase !== "resting";
  const isStruck = phase !== "s1_arrive";
  const p1Active =
    phase === "s1_arrive" || phase === "s1_reject" || phase === "s1_handoff";
  const p2Active = phase === "s2_itemize" || phase === "s2_handoff";
  const p3Active = phase === "s3_cite";
  const p2Dimmed =
    phase === "s1_arrive" || phase === "s1_reject" || phase === "s1_handoff";
  const p3Dimmed =
    phase === "s1_arrive" ||
    phase === "s1_reject" ||
    phase === "s1_handoff" ||
    phase === "s2_itemize" ||
    phase === "s2_handoff";
  const conn1Active = phase === "s1_handoff";
  const conn1Passed =
    phase === "s2_itemize" || phase === "s2_handoff" || phase === "s3_cite";
  const conn2Active = phase === "s2_handoff";
  const conn2Passed = phase === "s3_cite";
  const showVerifiedTag =
    phase === "resting" ||
    phase === "s2_handoff" ||
    phase === "s3_cite" ||
    (phase === "s2_itemize" && matchedLines >= 14);
  const chipLanded = phase === "resting" || phase === "s3_cite";
  const clampedMatched = Math.min(
    ALDER_CREEK_14_LINES.length,
    Math.max(0, matchedLines),
  );
  const runningCents = ALDER_CREEK_14_LINES.slice(0, clampedMatched).reduce(
    (sum, line) => sum + line.cents,
    0,
  );
  const displayedTotal = formatUsdFromCents(runningCents);
  const scrollIndex = Math.max(0, clampedMatched - VISIBLE_LEDGER_ROWS);
  const trackOffsetPx = scrollIndex * LEDGER_ROW_HEIGHT_PX;

  const handleCardOpen = (
    tab: ProofDrawerTab,
    target: string | null,
    source: string,
  ) => {
    if (isPlaying) {
      settleResting();
    }
    onOpenProof(tab, target, source);
  };

  return (
    <div ref={containerRef} className="bill-trail-wrap">
      <p className="bill-trail-sample-id">Sample Matter #2048 · Simulated</p>
      <div
        className={`bill-sequence-grid${isPlaying ? " is-animating" : ""}`}
        aria-label="Sample Matter #2048 $4,200 bill to draft progression"
      >
        {/* PANEL 1: REJECTED BARE SUMMARY */}
        <button
          type="button"
          className={`trail-card${p1Active ? " is-spotlight is-spotlight-coral" : ""}`}
          onClick={() => handleCardOpen("audit", "ex-b-rej", "home_trail_ex_b_rej")}
        >
          <span className="trail-head">
            <span className="trail-step-label">Balance summary</span>
            <span
              className={`trail-status ${isStruck ? "is-coral" : "is-neutral"}`}
            >
              {isStruck ? "Rejected" : "Checking"}
            </span>
          </span>

          <span className={`trail-visual trail-visual-rejected${isStruck ? " is-struck" : ""}`}>
            <span className="trail-doc-row">
              <strong className="trail-provider">
                Alder Creek Orthopedics · #BS-401
              </strong>
              <span className={`trail-amount-strike${isStruck ? " is-struck" : ""}`}>
                $4,200.00
              </span>
            </span>
            <span className="trail-flag-row">
              <span className={`trail-flag${isStruck ? " is-red" : ""}`}>
                No CPT codes
              </span>
              <span className={`trail-flag${isStruck ? " is-red" : ""}`}>
                No service dates
              </span>
            </span>
          </span>

          <span className="trail-line">
            Bare $4,200 balance summary rejected before counting a dollar.
          </span>
          <span className="trail-cue">
            Open the source <span className="trail-cue-arrow" aria-hidden="true">→</span>
          </span>
        </button>

        {/* CONNECTOR 1 -> 2 */}
        <div
          className={`trail-connector trail-connector-teal${conn1Active ? " is-active" : ""}${conn1Passed ? " is-passed" : ""}${isPlaying && !conn1Active && !conn1Passed ? " is-waiting" : ""}`}
          aria-hidden="true"
        >
          <svg
            className="trail-connector-svg"
            width="24"
            height="16"
            viewBox="0 0 24 16"
            fill="none"
          >
            <path
              className="trail-conn-base"
              d="M2 8H20M15 3L20.5 8L15 13"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              className="trail-conn-flow"
              d="M2 8H20M15 3L20.5 8L15 13"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* PANEL 2: ITEMIZED 14-LINE EXTRACT */}
        <button
          type="button"
          className={`trail-card${p2Active ? " is-spotlight is-spotlight-teal" : ""}${p2Dimmed ? " is-dimmed" : ""}`}
          onClick={() => handleCardOpen("audit", "ex-b-b1", "home_trail_ex_b_b1")}
        >
          <span className="trail-head">
            <span className="trail-step-label">Itemized extract</span>
            <span
              className={`trail-status ${showVerifiedTag ? "is-teal" : "is-indigo"}`}
            >
              {showVerifiedTag
                ? "Verified"
                : `${matchedLines} of 14 matched`}
            </span>
          </span>

          <span className="trail-visual trail-visual-verified">
            <span
              className="trail-ticks"
              aria-hidden="true"
            >
              {ALDER_CREEK_14_LINES.map((line, idx) => {
                const filled = idx < clampedMatched;
                return (
                  <span
                    key={line.lineNo}
                    className={`trail-tick${filled ? " is-filled" : ""}`}
                  />
                );
              })}
            </span>

            <span
              className={`trail-ledger-viewport${scrollIndex > 0 ? " has-top-fade" : ""}`}
            >
              <span
                className="trail-ledger-track"
                style={{ transform: `translateY(-${trackOffsetPx}px)` }}
              >
                {ALDER_CREEK_14_LINES.map((line, idx) => {
                  const matched = idx < clampedMatched;
                  const isLatest =
                    phase === "s2_itemize" && idx === clampedMatched - 1;
                  return (
                    <span
                      key={line.lineNo}
                      className={`trail-ledger-line${matched ? " is-matched" : ""}${isLatest ? " is-latest" : ""}`}
                    >
                      <span className="trail-ledger-check" aria-hidden="true">
                        {matched ? "✓" : "·"}
                      </span>
                      <span className="trail-ledger-date">{line.date}</span>
                      <span className="trail-ledger-code">{line.code}</span>
                      <span className="trail-ledger-desc">{line.label}</span>
                      <strong className="trail-extract-amt">{line.amount}</strong>
                    </span>
                  );
                })}
              </span>
            </span>

            <span className="trail-extract-row trail-extract-total is-unlocked">
              <span>
                {clampedMatched === ALDER_CREEK_14_LINES.length
                  ? "14 of 14 matched"
                  : `${clampedMatched} of 14 matched`}
              </span>
              <strong className="trail-extract-amt">{displayedTotal}</strong>
            </span>
          </span>

          <span className="trail-line">
            14 lines, each matched to a signed clinical note.
          </span>
          <span className="trail-cue">
            Open the source <span className="trail-cue-arrow" aria-hidden="true">→</span>
          </span>
        </button>

        {/* CONNECTOR 2 -> 3 */}
        <div
          className={`trail-connector trail-connector-indigo${conn2Active ? " is-active" : ""}${conn2Passed ? " is-passed" : ""}${isPlaying && !conn2Active && !conn2Passed ? " is-waiting" : ""}`}
          aria-hidden="true"
        >
          <svg
            className="trail-connector-svg"
            width="24"
            height="16"
            viewBox="0 0 24 16"
            fill="none"
          >
            <path
              className="trail-conn-base"
              d="M2 8H20M15 3L20.5 8L15 13"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              className="trail-conn-flow"
              d="M2 8H20M15 3L20.5 8L15 13"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* PANEL 3: CITED DRAFT PASSAGE */}
        <button
          type="button"
          className={`trail-card${p3Active ? " is-spotlight is-spotlight-indigo" : ""}${p3Dimmed ? " is-dimmed" : ""}`}
          onClick={() =>
            handleCardOpen("demand", "letter-alder-creek", "home_trail_letter")
          }
        >
          <span className="trail-head">
            <span className="trail-step-label">Cited draft</span>
            <span
              className={`trail-status ${chipLanded ? "is-teal" : "is-neutral"}`}
            >
              {chipLanded ? "Ready for attorney" : "Drafting"}
            </span>
          </span>

          <span className="trail-paper">
            <span className="trail-excerpt">
              On June 12, the orthopedist performed fluoroscopy-guided lumbar
              facet injections at L4-L5 and L5-S1, with care through July 28
              discharge (
              <span className={`trail-cite-chip${chipLanded ? " is-landed" : ""}`}>
                $4,200.00 · Ex. B-B1
              </span>
              ).
            </span>
            <span className="trail-attorney-bar">
              <strong>Settlement Demand: [ Attorney sets figure ]</strong>
            </span>
          </span>

          <span className="trail-line">
            Cited passage in your firm&apos;s format; your attorney sets the figure.
          </span>
          <span className="trail-cue">
            Open the source <span className="trail-cue-arrow" aria-hidden="true">→</span>
          </span>
        </button>
      </div>

      <div className="bill-trail-footer">
        <button
          type="button"
          className="btn-trail-primary"
          onClick={() => handleCardOpen("demand", null, "home_see_full_trail")}
        >
          See the full trail
        </button>
        <Link
          className="btn-trail-secondary"
          href="/records-to-demand"
          data-cta="bill_inspect_sample"
          onClick={() =>
            trackSiteEvent("brief_inspection_clicked", {
              cta: "bill_inspect_sample",
            })
          }
        >
          Inspect a sample demand
        </Link>
        <button
          type="button"
          className="btn-trail-replay"
          onClick={() => {
            hasPlayedRef.current = true;
            startAnimation();
            trackSiteEvent("bill_trail_replayed", { source: "homepage" });
          }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          {isPlaying ? "Replaying..." : "Replay"}
        </button>
      </div>
    </div>
  );
}
