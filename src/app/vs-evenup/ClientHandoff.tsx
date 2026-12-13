"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BillTrailSequence } from "@/components/BillTrailSequence";
import { ProofDrawer, type ProofDrawerTab } from "@/components/proof/ProofDrawer";
import { BOUNDARIES } from "@/data/boundaries";
import { CANONICAL_ZERO_PHI_SMS } from "@/data/homepage";
import { MONDAY_MEMO } from "@/data/sample-matters";
import { trackSiteEvent } from "@/lib/posthog";
import styles from "./comparison.module.css";

const sample = BOUNDARIES.clientContactRule;
type Screen = "message" | "form" | "question" | "confirmed" | "sent";
type Proof = { tab: ProofDrawerTab; target: string | null };

function CheckIn({ onBriefChange }: { onBriefChange: (open: boolean) => void }) {
  const [screen, setScreen] = useState<Screen>("message");
  const viewport = useRef<HTMLDivElement>(null);
  const done = screen === "confirmed" || screen === "sent";

  function show(next: Screen) {
    onBriefChange(next === "sent");
    setScreen(next);
    viewport.current?.focus({ preventScroll: true });
    trackSiteEvent("client_contact_step_selected", {
      mode: next === "message" ? "replay" : next,
    });
  }

  return (
    <div className={styles.phone} data-screen={screen}>
      <div className={styles.status}>
        <span>9:41</span>
        <span aria-hidden="true" />
        <svg width="40" height="12" viewBox="0 0 40 12" fill="currentColor" aria-hidden="true">
          <path d="M0 8h2v3H0zM4 6h2v5H4zM8 4h2v7H8zM12 2h2v9h-2zM22 3h13v6H22zM38 4h2v4h-2z" />
          <rect x="20" y="1" width="17" height="10" rx="2" stroke="currentColor" fill="none" />
        </svg>
      </div>
      <div ref={viewport} className={styles.viewport} tabIndex={-1} role="group" aria-label="Client phone">
        <div className={styles.sender}>
          <span aria-hidden="true">M&amp;T</span>
          <strong>{MONDAY_MEMO.firmName}</strong>
          <small>{screen === "message" ? "Text message" : "Secure check-in"}</small>
        </div>
        <div key={screen} className={styles.screen}>
          {screen === "message" && (
            <div className={styles.bubble}>
              {CANONICAL_ZERO_PHI_SMS.bodyPrefix}{" "}
              <button onClick={() => show("form")} aria-label="Open secure check-in form">
                <span>{CANONICAL_ZERO_PHI_SMS.linkText}</span>
                <strong>
                  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7">
                    <rect x="4" y="8" width="12" height="10" rx="2" />
                    <path d="M6 8V6a4 4 0 0 1 8 0v2M10 12v2" />
                  </svg>
                  Open secure form
                </strong>
              </button>
            </div>
          )}
          {(screen === "form" || screen === "question") && (
            <>
              <dl className={styles.fields}>
                {sample.formFields.map(({ label, value }) => (
                  <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                ))}
              </dl>
              {screen === "question" && <div className={styles.question}>{sample.freeTextEscalation}</div>}
              <button className={styles.submit} onClick={() => show(screen === "question" ? "sent" : "confirmed")}>
                {screen === "question" ? "Send with question" : "Confirm visits"}
              </button>
              <button className={styles.option} onClick={() => show(screen === "question" ? "form" : "question")}>
                {screen === "question" ? "Remove question" : "+ Add a question"}
              </button>
            </>
          )}
          {done && (
            <div className={styles.result}>
              <strong>{screen === "confirmed" ? "Visit confirmed. No call needed." : "Question sent to Mercer & Thorne."}</strong>
              <button className={styles.option} onClick={() => show("form")}>Try the other response</button>
            </div>
          )}
        </div>
        <span className="sr-only" role="status">
          {screen === "form" && "Secure form open. Confirm visits or add a question."}
          {screen === "question" && sample.freeTextEscalation}
          {screen === "confirmed" && "Catena recorded the dates. No call needed."}
          {screen === "sent" && "Check-ins paused. Call brief sent to Maya Torres."}
        </span>
      </div>
      {screen !== "message" && (
        <button className={styles.replay} onClick={() => show("message")}>
          <span aria-hidden="true">↻</span> Replay check-in
        </button>
      )}
    </div>
  );
}

function CallBrief({ brief }: { brief: React.RefObject<HTMLDetailsElement | null> }) {
  return (
    <details ref={brief} id="call-brief" className={styles.brief}
      onToggle={event => {
        if (event.currentTarget.open) trackSiteEvent("comparison_proof_opened", { proof: "call_brief" });
      }}
    >
      <summary><span>See the call brief</span><span>Hide the call brief</span></summary>
      <div className={styles.mail}>
        <div>To <strong>Maya Torres, Paralegal</strong></div>
        <h3>#2048 · Check-ins paused</h3>
        <blockquote>“{sample.freeTextEscalation}”</blockquote>
        <p>Catena paused routine check-ins. Your team decides how to respond and when to resume.</p>
        <p><strong>In this example</strong>, Maya chooses to call from {MONDAY_MEMO.firmName}. She directs Catena to resume factual check-ins after the orthopedic review.</p>
      </div>
    </details>
  );
}

function BillTrail() {
  const [expanded, setExpanded] = useState(false);
  const [proof, setProof] = useState<Proof | null>(null);
  const close = useCallback(() => setProof(null), []);

  return (
    <>
      <details id="bill-trail" className={styles.trail}
        onToggle={event => {
          const open = event.currentTarget.open;
          setExpanded(open);
          if (open) trackSiteEvent("comparison_proof_opened", { proof: "bill_trail" });
        }}
      >
        <summary><span>On the provider side</span>Trace the $4,200 to the draft</summary>
        <p>Catena follows up on a $4,200 balance, obtains the itemized bill, matches all 14 charges to signed notes and cites the amount in the draft demand.</p>
        {expanded && (
          <BillTrailSequence
            source="vs-evenup"
            onOpenProof={(tab, target) => {
              trackSiteEvent("comparison_proof_opened", { proof: target ?? tab });
              setProof({ tab, target });
            }}
          />
        )}
      </details>
      <ProofDrawer
        open={proof !== null}
        activeTab={proof?.tab ?? "audit"}
        focusTargetId={proof?.target ?? null}
        onSelectTab={tab => setProof({ tab, target: null })}
        onClose={close}
      />
    </>
  );
}

export function ClientHandoff() {
  const brief = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function openAnchor() {
      const hash = window.location.hash;
      if (hash !== "#bill-trail" && hash !== "#call-brief") return;
      const panel = document.querySelector<HTMLDetailsElement>(hash);
      if (panel) {
        panel.open = true;
        panel.scrollIntoView({ block: "start" });
      }
    }
    openAnchor();
    window.addEventListener("hashchange", openAnchor);
    return () => window.removeEventListener("hashchange", openAnchor);
  }, []);

  return (
    <div className={styles.scene}>
      <div className={styles.sample}>Sample matter #2048 · Simulated</div>
      <div className={styles.fork}>
        <CheckIn onBriefChange={open => {
          if (brief.current) brief.current.open = open;
        }} />
        <svg className={styles.paths} preserveAspectRatio="none" viewBox="0 0 100 400" fill="none" aria-hidden="true">
          <path d="M0 200H30Q50 200 50 180V120Q50 100 70 100H100" />
          <path d="M0 200H30Q50 200 50 220V280Q50 300 70 300H100" />
        </svg>
        <div className={styles.outcomes}>
          <div>
            <span>Routine update</span>
            <h3>The client confirms a visit.</h3>
            <p>Catena records the visit date and next appointment. No call needed.</p>
          </div>
          <div>
            <span>Client needs attention</span>
            <h3>The client asks a question.</h3>
            <p>Catena pauses check-ins and sends the question and context to your paralegal.</p>
            <CallBrief brief={brief} />
          </div>
        </div>
      </div>
      <p className={styles.rule}>
        Open-ended replies go to firm staff. If a client misses check-ins, your firm’s rules determine when Catena sends a call brief.
      </p>
      <BillTrail />
    </div>
  );
}
