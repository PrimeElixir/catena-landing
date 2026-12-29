"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MATTER_2048_PROOF } from "@/data/sample-matters";

interface TreatmentTimelineChartProps {
  active?: boolean;
  variant?: "interim_aug10" | "handoff_aug28";
}

export function TreatmentTimelineChart({
  active = true,
  variant = "interim_aug10",
}: TreatmentTimelineChartProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [fadeLeft, setFadeLeft] = useState(false);
  const [fadeRight, setFadeRight] = useState(false);

  const syncFades = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setFadeLeft(el.scrollLeft > 4);
    setFadeRight(maxScroll > 4 && el.scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    if (!active) return;
    const raf = window.requestAnimationFrame(() => {
      const el = scrollRef.current;
      if (!el) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll > 4) {
        el.scrollLeft = maxScroll;
      }
      syncFades();
    });

    window.addEventListener("resize", syncFades, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", syncFades);
    };
  }, [active, syncFades]);

  const frameCls = [
    "timeline-scroll-frame",
    fadeLeft ? "has-fade-left" : "",
    fadeRight ? "has-fade-right" : "",
  ]
    .filter(Boolean)
    .join(" ");

  if (variant === "handoff_aug28") {
    return (
      <div
        className="timeline-chart-card"
        aria-label="Visual treatment timeline progression for Sample Matter #2048 (August 28 handoff)"
      >
        <div className="timeline-chart-head">
          <strong>
            Visual Treatment Timeline · Documented Clinical Progression (Apr 9
            to Jul 28)
          </strong>
          <span>Aug 28 Verified: $13,060</span>
        </div>
        <div className={frameCls}>
          <div
            className="timeline-svg-scroll"
            ref={scrollRef}
            onScroll={syncFades}
          >
            <svg
              className="timeline-svg"
              viewBox="0 0 680 184"
              role="img"
              aria-label="Cumulative verified medical expenses from $4,600 on April 9 (EMS and ED) to $13,060 on July 28"
            >
              <line x1="56" y1="26" x2="646" y2="26" stroke="#E2E8F0" strokeWidth="1" />
              <line x1="56" y1="68" x2="646" y2="68" stroke="#E2E8F0" strokeWidth="1" />
              <line x1="56" y1="110" x2="646" y2="110" stroke="#E2E8F0" strokeWidth="1" />
              <line x1="56" y1="146" x2="646" y2="146" stroke="#CBD5E1" strokeWidth="1.2" />

              <text x="48" y="30" textAnchor="end" fill="#425466" fontSize="10">$13.1k</text>
              <text x="48" y="72" textAnchor="end" fill="#425466" fontSize="10">$8.7k</text>
              <text x="48" y="114" textAnchor="end" fill="#425466" fontSize="10">$4.4k</text>
              <text x="48" y="150" textAnchor="end" fill="#425466" fontSize="10">$0</text>

              <polyline
                fill="none"
                stroke="#0D9488"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                points="98,104 224,95 350,78 476,44 604,26"
              />

              <circle cx="98" cy="104" r="5" fill="#0D9488" />
              <circle cx="224" cy="95" r="5" fill="#0D9488" />
              <circle cx="350" cy="78" r="5" fill="#0D9488" />
              <circle cx="476" cy="44" r="5" fill="#0D9488" />
              <circle cx="604" cy="26" r="5.5" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2" />

              <text x="98" y="81" textAnchor="middle" fill="#0A2540" fontSize="10" fontWeight="700">04/09 EMS+ED</text>
              <text x="98" y="93" textAnchor="middle" fill="#0D9488" fontSize="10" fontWeight="600">$4,600</text>

              <text x="224" y="72" textAnchor="middle" fill="#0A2540" fontSize="10" fontWeight="700">04/12 Ortho</text>
              <text x="224" y="84" textAnchor="middle" fill="#0D9488" fontSize="10" fontWeight="600">$5,595</text>

              <text x="350" y="55" textAnchor="middle" fill="#0A2540" fontSize="10" fontWeight="700">05/03 MRI</text>
              <text x="350" y="67" textAnchor="middle" fill="#0D9488" fontSize="10" fontWeight="600">$7,435</text>

              <text x="476" y="23" textAnchor="middle" fill="#0A2540" fontSize="10" fontWeight="700">06/12 Facet Inj.</text>
              <text x="476" y="35" textAnchor="middle" fill="#0D9488" fontSize="10" fontWeight="600">$11,085*</text>

              <text x="604" y="13" textAnchor="middle" fill="#0A2540" fontSize="10" fontWeight="700">07/28 Discharge</text>
              <text x="604" y="45" textAnchor="middle" fill="#0D9488" fontSize="10" fontWeight="700">$13,060*</text>

              <text x="98" y="164" textAnchor="middle" fill="#425466" fontSize="9.5">Ex. A &amp; E</text>
              <text x="224" y="164" textAnchor="middle" fill="#425466" fontSize="9.5">Ex. B</text>
              <text x="350" y="164" textAnchor="middle" fill="#425466" fontSize="9.5">Ex. C</text>
              <text x="476" y="164" textAnchor="middle" fill="#425466" fontSize="9.5">Ex. B</text>
              <text x="604" y="164" textAnchor="middle" fill="#425466" fontSize="9.5">Ex. B &amp; D</text>
            </svg>
          </div>
        </div>
        <p className="timeline-swipe-hint">
          Swipe chart left for earlier April dates
        </p>
        <p className="timeline-chart-note">
          *Includes intermediate orthopedic follow-ups (May 8 brace/PT referral
          through July 28 discharge) and 11 supported PT visits. Hospital ED
          ($3,420) cleared August 27, bringing verified medical expenses to
          $13,060 across all five providers.
        </p>
      </div>
    );
  }

  return (
    <div
      className="timeline-chart-card"
      aria-label="Visual treatment timeline progression for Sample Matter #2048 (August 10 interim)"
    >
      <div className="timeline-chart-head">
        <strong>
          Visual Treatment Timeline · Documented Clinical Progression (Apr 9 to
          Jul 28)
        </strong>
        <span>Aug 10 Interim: {MATTER_2048_PROOF.totals.verified}</span>
      </div>
      <div className={frameCls}>
        <div
          className="timeline-svg-scroll"
          ref={scrollRef}
          onScroll={syncFades}
        >
          <svg
            className="timeline-svg"
            viewBox="0 0 680 184"
            role="img"
            aria-label="Cumulative verified medical expenses from $1,180 on April 9 to $9,640 on July 28"
          >
            <line x1="56" y1="26" x2="646" y2="26" stroke="#E2E8F0" strokeWidth="1" />
            <line x1="56" y1="68" x2="646" y2="68" stroke="#E2E8F0" strokeWidth="1" />
            <line x1="56" y1="110" x2="646" y2="110" stroke="#E2E8F0" strokeWidth="1" />
            <line x1="56" y1="146" x2="646" y2="146" stroke="#CBD5E1" strokeWidth="1.2" />

            <text x="48" y="30" textAnchor="end" fill="#425466" fontSize="10">$9,640</text>
            <text x="48" y="72" textAnchor="end" fill="#425466" fontSize="10">$6.4k</text>
            <text x="48" y="114" textAnchor="end" fill="#425466" fontSize="10">$3.2k</text>
            <text x="48" y="150" textAnchor="end" fill="#425466" fontSize="10">$0</text>

            <polyline
              fill="none"
              stroke="#0D9488"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              points="98,131 224,119 350,96 476,51 604,26"
            />

            <circle cx="98" cy="131" r="5" fill="#0D9488" />
            <circle cx="224" cy="119" r="5" fill="#0D9488" />
            <circle cx="350" cy="96" r="5" fill="#0D9488" />
            <circle cx="476" cy="51" r="5" fill="#0D9488" />
            <circle cx="604" cy="26" r="5.5" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2" />

            <text x="98" y="109" textAnchor="middle" fill="#0A2540" fontSize="10" fontWeight="700">04/09 EMS</text>
            <text x="98" y="121" textAnchor="middle" fill="#0D9488" fontSize="10" fontWeight="600">$1,180</text>

            <text x="224" y="96" textAnchor="middle" fill="#0A2540" fontSize="10" fontWeight="700">04/12 Ortho</text>
            <text x="224" y="108" textAnchor="middle" fill="#0D9488" fontSize="10" fontWeight="600">$2,175</text>

            <text x="350" y="73" textAnchor="middle" fill="#0A2540" fontSize="10" fontWeight="700">05/03 MRI</text>
            <text x="350" y="85" textAnchor="middle" fill="#0D9488" fontSize="10" fontWeight="600">$4,015</text>

            <text x="476" y="29" textAnchor="middle" fill="#0A2540" fontSize="10" fontWeight="700">06/12 Facet Inj.</text>
            <text x="476" y="41" textAnchor="middle" fill="#0D9488" fontSize="10" fontWeight="600">$7,665*</text>

            <text x="604" y="13" textAnchor="middle" fill="#0A2540" fontSize="10" fontWeight="700">07/28 Discharge</text>
            <text x="604" y="45" textAnchor="middle" fill="#0D9488" fontSize="10" fontWeight="700">$9,640*</text>

            <text x="98" y="164" textAnchor="middle" fill="#425466" fontSize="9.5">Ex. A</text>
            <text x="224" y="164" textAnchor="middle" fill="#425466" fontSize="9.5">Ex. B</text>
            <text x="350" y="164" textAnchor="middle" fill="#425466" fontSize="9.5">Ex. C</text>
            <text x="476" y="164" textAnchor="middle" fill="#425466" fontSize="9.5">Ex. B</text>
            <text x="604" y="164" textAnchor="middle" fill="#425466" fontSize="9.5">Ex. B &amp; D</text>
          </svg>
        </div>
      </div>
      <p className="timeline-swipe-hint">
        Swipe chart left for earlier April dates
      </p>
      <p className="timeline-chart-note">
        *Includes intermediate ortho follow-ups and 11 verified PT sessions.
        Lindenwood Regional ED ($3,420) remains open on Aug 10 and closes to
        $13,060 in the on-demand Aug 28 sample PDF.
      </p>
    </div>
  );
}
