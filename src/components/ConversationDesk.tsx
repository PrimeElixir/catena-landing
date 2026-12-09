"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { BookingCalendar } from "@/components/BookingCalendar";
import { BOOKING_URL, CONTACT_EMAIL } from "@/lib/booking";
import { getAttribution, trackSiteEvent } from "@/lib/posthog";

type IntentKey = "walkthrough" | "five-matters" | "sample" | "security" | "loi";

interface IntentSpec {
  tabLabel: string;
  headline: string;
  subcopy: string;
  formHeading: string;
  submitLabel: string;
  optionLabel: string;
  formFirst: boolean;
  agenda: readonly string[];
}

const INTENTS: Record<IntentKey, IntentSpec> = {
  walkthrough: {
    tabLabel: "15-min walkthrough",
    headline: "Book a 15-minute matter walkthrough",
    subcopy:
      "Spend 15 minutes on Microsoft Teams reviewing a live Morning Glance, itemized billing audit, and complete Sample Matter #2048 draft demand package.",
    formHeading: "Prefer async review? Request materials here",
    submitLabel: "Send walkthrough request",
    optionLabel: "Schedule a 15-minute matter walkthrough",
    formFirst: false,
    agenda: [
      "Walk through a real Monday Morning Glance and direct decision view.",
      "Trace how itemized CMS-1500/UB-04 audits catch bare balance summaries.",
      "Inspect the complete draft demand package in firm format alongside CMS coexistence.",
    ],
  },
  "five-matters": {
    tabLabel: "Discuss five matters",
    headline: "Discuss five candidate matters",
    subcopy:
      "Review five backlogged or stalled pre-suit files against Cohort 1 terms ($1,000 fixed base including complete draft demand, 30/30/40) in 15 minutes.",
    formHeading: "Send five-matter request without a calendar invite",
    submitLabel: "Submit five-matter inquiry",
    optionLabel: "Discuss five candidate pre-lit matters",
    formFirst: false,
    agenda: [
      "Review eligibility for five single-claimant, single-incident files.",
      "Walk through the Days 7 to 10 Baseline Gap Inventory and milestone triggers.",
      "Confirm Month 6 continuation/handover options and ABA Op. 512 billing.",
    ],
  },
  sample: {
    tabLabel: "Sample Deliverable",
    headline: "Request Sample Deliverable",
    subcopy:
      "Have a complete simulated Baseline Gap Inventory, Visual Treatment Timeline, Evidence-Linked Specials Ledger, and Draft Demand Package sent directly to your inbox for team review.",
    formHeading: "Where should we send the Sample Deliverable?",
    submitLabel: "Send Sample Deliverable",
    optionLabel: "Send Sample Deliverable PDF (simulated matter)",
    formFirst: true,
    agenda: [
      "Receive the simulated sample deliverable packet directly in your inbox.",
      "Review page-level citations linking demand figures to clinical and billing scans.",
      "Optionally schedule a 15-minute walkthrough after your head paralegal reviews it.",
    ],
  },
  security: {
    tabLabel: "Security & BAA",
    headline: "Request Security, BAA & CMS Materials",
    subcopy:
      "Obtain our current BAA template, tenant isolation summary, and CMS workflow checklist for firm counsel review.",
    formHeading: "Where should we send the Security & BAA Packet?",
    submitLabel: "Send Security & BAA Packet",
    optionLabel: "Send Security, BAA & CMS Workflow Packet",
    formFirst: true,
    agenda: [
      "Review current BAA language, HIPAA safeguards, and zero-training assurances.",
      "Confirm which CMS workflow fits your firm (Filevine, SmartAdvocate, Litify, Clio, CasePeer, Neos, or shared folders).",
      "Schedule a 15-minute technical walkthrough with Brian McLeod if helpful.",
    ],
  },
  loi: {
    tabLabel: "1-Page Founding LOI",
    headline: "Request 1-Page Founding Partner LOI",
    subcopy:
      "Review the plain-English one-page Founding LOI locking the $1,000 Cohort 1 base fee across five matters and a 12-month reorder rate lock.",
    formHeading: "Where should we send the 1-Page Founding LOI?",
    submitLabel: "Send 1-Page Founding LOI",
    optionLabel: "Send 1-Page Founding Partner LOI ($1,000 lock)",
    formFirst: true,
    agenda: [
      "Inspect the one-page Founding LOI (paid engagement, no automatic renewal).",
      "Confirm 30/30/40 delivery-earned milestones and Month 6 handover options.",
      "Coordinate Business Associate Agreement review with your firm counsel.",
    ],
  },
};

const INTENT_ORDER: readonly IntentKey[] = [
  "walkthrough",
  "five-matters",
  "sample",
  "security",
  "loi",
];

function createUuidV4(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function isIntentKey(val: string | null): val is IntentKey {
  return Boolean(val && val in INTENTS);
}

export function ConversationDesk() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get("intent");

  const paramIntent: IntentKey = isIntentKey(initialParam)
    ? initialParam
    : "walkthrough";
  const [manualSelection, setManualSelection] = useState<{
    forParam: string | null;
    intent: IntentKey;
  } | null>(null);
  const currentIntent: IntentKey =
    manualSelection && manualSelection.forParam === initialParam
      ? manualSelection.intent
      : paramIntent;

  const setCurrentIntent = (nextIntent: IntentKey) => {
    setManualSelection({ forParam: initialParam, intent: nextIntent });
  };

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [firm, setFirm] = useState("");
  const [role, setRole] = useState("managing-partner");
  const [monthlyVolume, setMonthlyVolume] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<{
    kind: "success" | "fallback" | "error";
    text: string;
    mailtoHref?: string;
  } | null>(null);

  const retryKeyRef = useRef<{ signature: string; key: string } | null>(null);

  const cfg = INTENTS[currentIntent];

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const payload = {
      name: name.trim(),
      email: email.trim(),
      firm: firm.trim(),
      role,
      ...(monthlyVolume ? { monthlyVolume } : {}),
      intent: currentIntent,
      website: "",
    };

    const sig = JSON.stringify(payload);
    if (!retryKeyRef.current || retryKeyRef.current.signature !== sig) {
      retryKeyRef.current = { signature: sig, key: createUuidV4() };
    }

    setSubmitting(true);
    setSubmitState(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": retryKeyRef.current.key,
        },
        body: JSON.stringify(payload),
      });

      const body = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        code?: string;
        message?: string;
        retryable?: boolean;
      };

      const attr = getAttribution();

      if (response.ok && body.success) {
        if (currentIntent === "sample") {
          trackSiteEvent("sample_deliverable_requested", { attribution: attr });
        } else if (currentIntent === "loi") {
          trackSiteEvent("loi_requested", { attribution: attr });
        }
        trackSiteEvent("async_inquiry_submitted", {
          request_type: currentIntent,
        });
        retryKeyRef.current = null;
        setSubmitState({
          kind: "success",
          text: `Inquiry received (${cfg.optionLabel}). Brian McLeod will respond directly to ${payload.email}.`,
        });
        return;
      }

      if (response.status === 503 && body.code === "contact_unavailable") {
        const subject = encodeURIComponent(`Catena inquiry: ${cfg.optionLabel}`);
        const mailBody = encodeURIComponent(
          `Name: ${payload.name}\nFirm: ${payload.firm}\nRole: ${payload.role}\nTrack: ${cfg.optionLabel}\n`,
        );
        trackSiteEvent("async_inquiry_fallback_mailto", {
          request_type: currentIntent,
        });
        setSubmitState({
          kind: "fallback",
          text: `Online form delivery is offline in this environment. Email Brian McLeod directly at ${CONTACT_EMAIL}.`,
          mailtoHref: `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${mailBody}`,
        });
        return;
      }

      setSubmitState({
        kind: "error",
        text:
          body.message ||
          `Please verify your business contact details or email ${CONTACT_EMAIL}.`,
      });
    } catch {
      setSubmitState({
        kind: "error",
        text: `Network error sending your request. Retry below or email ${CONTACT_EMAIL}.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="hero-section">
      <div className="container">
        <div className="hero-left">
          <h1>{cfg.headline}</h1>
          <p className="hero-subcopy">{cfg.subcopy}</p>
        </div>

        <div style={{ marginTop: "1.5rem" }}>
          <div
            className="segmented-control"
            role="tablist"
            aria-label="Conversation track"
          >
            {INTENT_ORDER.map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                data-intent-tab={key}
                aria-selected={currentIntent === key}
                onClick={() => {
                  setCurrentIntent(key);
                  setSubmitState(null);
                }}
              >
                {INTENTS[key].tabLabel}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`conversation-grid ${cfg.formFirst ? "is-form-first" : ""}`}
        >
          {/* Scheduling Column */}
          <div className="panel-surface panel-schedule-col">
            <h3>Schedule a 15-minute call directly</h3>
            <p
              className="muted"
              style={{ marginTop: "0.45rem", fontSize: "var(--text-sm)" }}
            >
              Hosted on Microsoft Teams. Includes the live Morning Glance,
              itemized bill verification, and complete draft demand package
              walkthrough.
            </p>

            <div className="schedule-frame-box">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  flexWrap: "wrap",
                  gap: "0.5rem",
                }}
              >
                <strong>Direct Founder Availability · 15 Minutes</strong>
                <span className="data-mono">Microsoft Teams</span>
              </div>
              <BookingCalendar />
              <div
                style={{
                  marginTop: "1rem",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "1rem",
                  alignItems: "center",
                }}
              >
                <a
                  href={BOOKING_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                  id="cal-slot-link"
                  onClick={() =>
                    trackSiteEvent("cal_booking_link_clicked", {
                      intent: currentIntent,
                    })
                  }
                >
                  Open booking in Cal.com
                </a>
                <a href={`mailto:${CONTACT_EMAIL}`} className="data-mono muted">
                  {CONTACT_EMAIL}
                </a>
              </div>
            </div>

            <div style={{ marginTop: "1.5rem" }}>
              <h3>What we cover in 15 minutes</h3>
              <ol
                style={{
                  margin: "0.65rem 0 0",
                  paddingLeft: "1.25rem",
                  display: "grid",
                  gap: "0.5rem",
                }}
              >
                {cfg.agenda.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          </div>

          {/* Async Closer & Direct Request Form (Promoted First for sample / security / loi) */}
          <div className="panel-surface panel-form-col">
            <h3>{cfg.formHeading}</h3>
            <p
              className="muted"
              style={{ marginTop: "0.45rem", fontSize: "var(--text-sm)" }}
            >
              Business contact details only. Do not include client names,
              patient identities, or medical details in this form.
            </p>

            <form className="form-grid" onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="firm-name">Firm name</label>
                <input
                  id="firm-name"
                  name="firm"
                  type="text"
                  required
                  minLength={2}
                  maxLength={160}
                  value={firm}
                  onChange={(e) => setFirm(e.target.value)}
                  placeholder="Example: Mercer & Thorne Injury Law"
                />
              </div>

              <div className="form-field">
                <label htmlFor="contact-name">Your name</label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Kate Mercer"
                />
              </div>

              <div className="form-field">
                <label htmlFor="contact-role">Your role</label>
                <select
                  id="contact-role"
                  name="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="managing-partner">
                    Managing partner / owner
                  </option>
                  <option value="attorney">Attorney</option>
                  <option value="operations">Operations</option>
                  <option value="pre-lit-lead">Pre-lit lead</option>
                  <option value="paralegal-case-manager">
                    Paralegal / case manager
                  </option>
                  <option value="records-specialist">Records specialist</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="work-email">Work email</label>
                <input
                  id="work-email"
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@lawfirm.com"
                />
              </div>

              <div className="form-field">
                <label htmlFor="request-type">
                  What you would like sent or scheduled
                </label>
                <select
                  id="request-type"
                  name="intent"
                  value={currentIntent}
                  onChange={(e) => {
                    const next = e.target.value;
                    if (isIntentKey(next)) {
                      setCurrentIntent(next);
                    }
                  }}
                >
                  {INTENT_ORDER.map((key) => (
                    <option key={key} value={key}>
                      {INTENTS[key].optionLabel}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="monthly-volume">
                  Typical new PI matters per month (optional)
                </label>
                <select
                  id="monthly-volume"
                  name="monthlyVolume"
                  value={monthlyVolume}
                  onChange={(e) => setMonthlyVolume(e.target.value)}
                >
                  <option value="">Select range</option>
                  <option value="under-25">Fewer than 25</option>
                  <option value="25-99">25 to 99</option>
                  <option value="100-plus">100 or more</option>
                  <option value="unsure">Not sure</option>
                </select>
              </div>

              <button
                type="submit"
                className="btn-primary"
                disabled={submitting}
              >
                {submitting ? "Sending..." : cfg.submitLabel}
              </button>
            </form>

            {submitState && (
              <div
                className={`form-confirm ${submitState.kind === "fallback" ? "is-fallback" : ""}`}
                role="status"
                aria-live="polite"
              >
                <p>{submitState.text}</p>
                {submitState.mailtoHref && (
                  <p style={{ marginTop: "0.5rem" }}>
                    <a href={submitState.mailtoHref} className="text-link-quiet">
                      Open pre-addressed email to {CONTACT_EMAIL}
                    </a>
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
