"use client";

import { useState } from "react";
import { BOUNDARIES } from "@/data/boundaries";
import { trackSiteEvent } from "@/lib/posthog";

type PhoneMode = "sms" | "form" | "escalation";

export function ClientContactFlow() {
  const [mode, setMode] = useState<PhoneMode>("sms");
  const rule = BOUNDARIES.clientContactRule;

  const switchMode = (nextMode: PhoneMode) => {
    setMode(nextMode);
    trackSiteEvent("client_contact_step_selected", { mode: nextMode });
  };

  return (
    <div>
      <div
        style={{
          marginBottom: "1.25rem",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          className="segmented-control"
          role="tablist"
          aria-label="Client communication steps"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "sms"}
            onClick={() => switchMode("sms")}
          >
            1. Zero-PHI SMS
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "form"}
            onClick={() => switchMode("form")}
          >
            2. Encrypted form
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "escalation"}
            onClick={() => switchMode("escalation")}
          >
            3. Free-text reply
          </button>
        </div>
      </div>

      <div className="phone-gallery-stage">
        <div className="phone-frame">
          <div className="phone-notch" aria-hidden="true" />
          {mode === "sms" && (
            <>
              <div className="phone-topbar">
                <span>Mercer &amp; Thorne SMS</span>
                <span className="data-mono">Zero-PHI</span>
              </div>
              <div className="phone-thread">
                <div className="msg-firm">{rule.smsPrompt}</div>
              </div>
              <div className="phone-firewall-route">
                <strong>Generic firm link only.</strong> The text message
                includes no provider name, diagnosis, or treatment dates.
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
                <strong>Captured securely inside form.</strong> Attendance records
                log directly to treatment continuity with no Catena phone call
                placed.
              </div>
            </>
          )}

          {mode === "escalation" && (
            <>
              <div className="phone-topbar">
                <span>Mercer &amp; Thorne SMS</span>
                <span className="data-mono">Escalated</span>
              </div>
              <div className="phone-thread">
                <div className="msg-firm">{rule.smsPrompt}</div>
                <div className="msg-client is-escalation">
                  {rule.freeTextEscalation}
                </div>
              </div>
              <div className="phone-firewall-route is-escalation">
                <strong>Automation paused immediately.</strong> No automated
                reply was sent. Routed straight to Maya Torres (Firm Paralegal)
                for a personal call.
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
