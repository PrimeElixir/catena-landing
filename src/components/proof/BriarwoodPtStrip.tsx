"use client";

import { useEffect, useRef } from "react";
import { MATTER_2048_PROOF } from "@/data/sample-matters";

interface BriarwoodPtStripProps {
  autoScrollToGap?: boolean;
}

export function BriarwoodPtStrip({
  autoScrollToGap = false,
}: BriarwoodPtStripProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const gapColRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!autoScrollToGap) return;
    const raf = window.requestAnimationFrame(() => {
      const container = scrollRef.current;
      const gapCol = gapColRef.current;
      if (!container || !gapCol) return;
      const targetLeft =
        gapCol.offsetLeft - container.clientWidth / 2 + gapCol.offsetWidth / 2;
      container.scrollLeft = Math.max(0, targetLeft);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [autoScrollToGap]);

  return (
    <div
      className="pt-strip-wrap"
      aria-label="Briarwood Physical Therapy 13-date visual summary strip"
    >
      <div className="pt-strip-head">
        <strong>
          Briarwood PT · 13-Date Ledger vs. SOAP Inventory (05/10 to 07/28)
        </strong>
        <span>11 Verified ($2,420) · 1 Admin ($75) · 1 Held ($220)</span>
      </div>
      <div className="pt-strip-scroll" ref={scrollRef}>
        <div className="pt-strip-grid">
          <div className="pt-col pt-col-labels">
            <span>Date</span>
            <span>Ledger</span>
            <span>SOAP</span>
            <span>Audit</span>
          </div>
          {MATTER_2048_PROOF.briarwoodPtStrip.map((col) => {
            const isGap = col.kind === "gap";
            const isAdmin = col.kind === "admin";
            return (
              <div
                key={col.id}
                id={isGap ? "pt-col-0719" : undefined}
                ref={isGap ? gapColRef : undefined}
                className={[
                  "pt-col",
                  isAdmin ? "pt-col-adm" : "",
                  isGap ? "pt-col-gap" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <span className="pt-date">{col.date}</span>
                <span className="pt-amt">{col.amount}</span>
                <span
                  className={`pt-soap ${
                    isGap
                      ? "pt-soap-gap"
                      : isAdmin
                        ? "pt-soap-adm"
                        : "pt-soap-ok"
                  }`}
                >
                  {col.soap}
                </span>
                <span
                  className={`pt-res ${
                    isGap
                      ? "pt-res-gap"
                      : isAdmin
                        ? "pt-res-adm"
                        : "pt-res-ok"
                  }`}
                >
                  {col.result}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
