"use client";

import { useState } from "react";
import { BOUNDARIES } from "@/data/boundaries";
import { SAMPLE_TAG } from "@/data/sample-matters";
import { trackSiteEvent } from "@/lib/posthog";

type PhoneMode = "routine" | "form" | "escalation" | "direction";

export function ClientContactFlow() {
  const [mode, setMode] = useState<PhoneMode>("routine");
  const rule = BOUNDARIES.clientContactRule;
  const activeWorked =
    rule.workedExample.find((w) => w.id === mode) ?? rule.workedExample[0];

  const switchMode = (nextMode: PhoneMode) => {
    setMode(nextMode);
    trackSiteEvent("client_contact_step_selected", { mode: nextMode });
  };

  return (
    <div>
      <div style={{ marginBottom: "1rem" }}>
        <div
          className="segmented-control is-grid-2x2"
          role="tablist"
          aria-label="Client communication steps"
        >
          {rule.workedExample.map((step) => (
            <button
              key={step.id}
              type="button"
              role="tab"
              aria-selected={mode === step.id}
              onClick={() => switchMode(step.id)}
            >
              {step.stepLabel}
            </button>
          ))}
        </div>
      </div>

      <div className="phone-gallery-stage">
        <div className="phone-frame">
          <div className="phone-notch" aria-hidden="true" />
          {mode === "routine" && (
            <>
              <div className="phone-topbar">
                <span>Mercer &amp; Thorne SMS</span>
                <span className="data-mono">Zero-PHI</span>
              </div>
              <div className="phone-thread">
                <div className="msg-firm">{rule.smsPrompt}</div>
              </div>
              <div className="phone-firewall-route">
                <strong>{activeWorked.stageTitle}:</strong> {activeWorked.detail}
              </div>
            </>
          )}

          {mode === "form" && (
            <>
              <div className="phone-topbar">
                <span>Encrypted Client Check-In</span>
                <span className="data-mono">TLS</span>
              </div>
              <div className="phone-browser-bar">{rule.formUrl}</div>
              <div className="encrypted-form-box">
                {rule.formFields.map((f) => (
                  <div key={f.label} className="encrypted-form-row">
                    <span className="muted">{f.label}</span>
                    <strong>{f.value}</strong>
                  </div>
                ))}
              </div>
              <div className="phone-firewall-route">
                <strong>{activeWorked.stageTitle}:</strong> {activeWorked.detail}
              </div>
            </>
          )}

          {mode === "escalation" && (
            <>
              <div className="phone-topbar">
                <span>Call Brief · #2048</span>
                <span className="data-mono">Staff Call</span>
              </div>
              <div className="phone-thread">
                <div className="msg-firm">{rule.smsPrompt}</div>
                <div className="msg-client is-escalation">
                  {rule.freeTextEscalation}
                </div>
              </div>
              <div className="phone-firewall-route is-escalation">
                <strong>{activeWorked.stageTitle}:</strong> {activeWorked.detail}
              </div>
            </>
          )}

          {mode === "direction" && (
            <>
              <div className="phone-topbar">
                <span>Firm Direction · #2048</span>
                <span className="data-mono">Recorded</span>
              </div>
              <div className="encrypted-form-box">
                <div className="encrypted-form-row">
                  <span className="muted">Client call placed by</span>
                  <strong>Maya Torres, Paralegal</strong>
                </div>
                <div className="encrypted-form-row">
                  <span className="muted">Catena calls placed</span>
                  <strong>0 (Firm Policy Card)</strong>
                </div>
                <div className="encrypted-form-row">
                  <span className="muted">Next authorized action</span>
                  <strong>Resume weekly check-in link</strong>
                </div>
              </div>
              <div className="phone-firewall-route">
                <strong>{activeWorked.stageTitle}:</strong> {activeWorked.detail}
              </div>
            </>
          )}
        </div>
        <p
          className="muted"
          style={{
            marginTop: "0.85rem",
            textAlign: "center",
            fontSize: "var(--text-mono)",
          }}
        >
          {SAMPLE_TAG}
        </p>
      </div>
    </div>
  );
}
