"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CANONICAL_ZERO_PHI_SMS,
  CLIENT_CHECKIN_STEPS,
} from "@/data/homepage";
import { trackSiteEvent } from "@/lib/posthog";

interface ClientCheckinPhoneProps {
  /** Trigger a play-once sequence when incremented (e.g., when parent <details> opens) */
  playTrigger?: number;
  /** Dark surface (Band 2) or light surface (/coexistence) */
  theme?: "dark" | "light";
}

function PadlockSvg() {
  return (
    <svg
      className="lock-svg"
      width="12"
      height="12"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="7"
        width="10"
        height="7"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ClientCheckinPhone({
  playTrigger = 0,
  theme = "dark",
}: ClientCheckinPhoneProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const playOnce = useCallback(() => {
    clearTimers();
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timersRef.current.push(window.setTimeout(() => setStepIndex(0), 0));
    if (reduced) return;

    timersRef.current.push(
      window.setTimeout(() => setStepIndex(1), 2100),
      window.setTimeout(() => setStepIndex(2), 4400),
      window.setTimeout(() => setStepIndex(3), 6800),
    );
  }, [clearTimers]);

  useEffect(() => {
    if (playTrigger > 0) {
      playOnce();
    } else {
      clearTimers();
    }
    return clearTimers;
  }, [playTrigger, playOnce, clearTimers]);

  const currentStep = CLIENT_CHECKIN_STEPS[stepIndex] ?? CLIENT_CHECKIN_STEPS[0];

  return (
    <div className={`checkin-stage ${theme === "light" ? "is-light" : ""}`}>
      <div
        className="checkin-steps"
        role="tablist"
        aria-label="Client check-in flow steps"
      >
        {CLIENT_CHECKIN_STEPS.map((step, idx) => {
          const active = idx === stepIndex;
          return (
            <button
              key={step.id}
              type="button"
              className={`checkin-step ${active ? "is-active" : ""}`}
              role="tab"
              aria-selected={active}
              onClick={() => {
                clearTimers();
                setStepIndex(idx);
                trackSiteEvent("client_contact_step_selected", {
                  mode: step.id,
                });
              }}
            >
              <strong>{step.title}</strong>
              <span>{step.description}</span>
            </button>
          );
        })}
      </div>

      <div className="phone-column">
        <div className="phone-mockup" aria-label="Simulated client phone view">
          <div className="phone-bezel">
            <div className="phone-status">
              <span>9:41</span>
              <span className="phone-sim-badge">Client phone · Simulated</span>
            </div>

            <div className="phone-viewport">
              {stepIndex === 0 && (
                <div className="phone-screen is-active">
                  <div className="phone-app-bar">
                    <strong>Mercer &amp; Thorne Injury Law</strong>
                    <span>Text Message</span>
                  </div>
                  <div className="sms-bubble">
                    {CANONICAL_ZERO_PHI_SMS.bodyPrefix}{" "}
                    <span className="sms-link">
                      {CANONICAL_ZERO_PHI_SMS.linkText}
                    </span>
                  </div>
                </div>
              )}

              {stepIndex === 1 && (
                <div className="phone-screen is-active">
                  <div className="phone-browser-bar-v2">
                    <PadlockSvg />
                    <span>{CANONICAL_ZERO_PHI_SMS.linkText}</span>
                  </div>
                  <div className="form-card">
                    <div className="form-row">
                      <span>Provider</span>
                      <strong>Briarwood PT</strong>
                    </div>
                    <div className="form-row">
                      <span>Recent visits</span>
                      <strong>Jun 24, Jul 1</strong>
                    </div>
                    <div className="form-row">
                      <span>Next visit</span>
                      <strong>Jul 8</strong>
                    </div>
                    <div className="form-submit-tag">Update recorded</div>
                  </div>
                </div>
              )}

              {stepIndex === 2 && (
                <div className="phone-screen is-active">
                  <div className="phone-browser-bar-v2">
                    <PadlockSvg />
                    <span>Mercer &amp; Thorne Portal</span>
                  </div>
                  <div className="sms-bubble sms-bubble-client">
                    Can I switch chiropractors before my MRI?
                  </div>
                  <div className="sms-bubble">
                    Thanks. Someone from Mercer &amp; Thorne will call you.
                  </div>
                </div>
              )}

              {stepIndex === 3 && (
                <div className="phone-screen phone-screen-call is-active">
                  <div className="incoming-call-screen">
                    <span className="incoming-call-label">Incoming call</span>
                    <strong className="incoming-call-name">
                      Mercer &amp; Thorne Injury Law
                    </strong>
                    <span className="incoming-call-sub">Firm office line</span>
                    <div className="incoming-call-btns" aria-hidden="true">
                      <span className="call-btn call-btn-decline">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                          <path
                            d="M5 14c4.5-3.2 9.5-3.2 14 0l1.5 2.2a1 1 0 0 1-.4 1.5l-2.6 1a1 1 0 0 1-1.1-.3l-1.5-1.6a10.4 10.4 0 0 0-5.8 0l-1.5 1.6a1 1 0 0 1-1.1.3l-2.6-1a1 1 0 0 1-.4-1.5L5 14Z"
                            fill="currentColor"
                          />
                        </svg>
                      </span>
                      <span className="call-btn call-btn-accept">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                          <path
                            d="M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.2c1.1.4 2.3.6 3.6.6a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.6 21 3 13.4 3 4a1 1 0 0 1 1-1h3.4a1 1 0 0 1 1 1c0 1.3.2 2.5.6 3.6a1 1 0 0 1-.2 1l-2.2 2.2Z"
                            fill="currentColor"
                          />
                        </svg>
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="phone-controls">
              <span>Step {stepIndex + 1} of 4</span>
              <button
                type="button"
                className="phone-replay-btn"
                onClick={() => {
                  playOnce();
                  trackSiteEvent("client_contact_step_selected", {
                    mode: "replay",
                  });
                }}
              >
                Replay
              </button>
            </div>
          </div>
        </div>
        <p className="phone-firm-caption">{currentStep.firmCaption}</p>
      </div>
    </div>
  );
}

export function ClientCheckinPhoneStill() {
  return (
    <div
      className="phone-still"
      aria-label="Simulated zero-PHI client text message"
    >
      <div className="phone-still-top">
        <strong>Mercer &amp; Thorne</strong>
        <span>SMS · Simulated</span>
      </div>
      <div className="phone-still-bubble">
        {CANONICAL_ZERO_PHI_SMS.bodyPrefix}{" "}
        <span className="sms-link">{CANONICAL_ZERO_PHI_SMS.linkText}</span>
      </div>
    </div>
  );
}
