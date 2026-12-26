"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useRef, useState, type FormEvent } from "react";
import { BookingCalendar } from "@/components/BookingCalendar";
import { SampleRequestForm } from "@/components/SampleRequestForm";
import { COMMERCIAL } from "@/data/commercial";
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
    headline: "Book a 15-minute walkthrough",
    subcopy:
      "Spend 15 minutes walking through one simulated matter with Brian McLeod, Catena's founder. See what you could hand off, when your team would step in, and how published Founding Program terms apply to your firm. No preparation, client details, or case files required.",
    formHeading: "Prefer email? Request a walkthrough",
    submitLabel: "Send walkthrough request",
    optionLabel: "Schedule a 15-minute matter walkthrough",
    formFirst: false,
    agenda: [
      "When a provider sends an incomplete response, who follows up?",
      "Which decisions would reach my paralegal or attorney, and how?",
      "What would five matters cost, including possible extras?",
    ],
  },
  "five-matters": {
    tabLabel: "Discuss five matters",
    headline: "Discuss five candidate matters",
    subcopy:
      "Considering the paid five-matter Founding Program? Have five active or backlogged pre-suit matters in mind. In 15 minutes we'll cover fit, scope, cost and timing. No client names, identifying details or files needed.",
    formHeading: "Send five-matter inquiry by email",
    submitLabel: "Submit five-matter inquiry",
    optionLabel: "Discuss five candidate pre-lit matters",
    formFirst: false,
    agenda: [
      "Discuss fit across five candidate tort-state pre-suit matters in general terms.",
      "Review scope, included providers, milestone delivery, and start timing.",
      "Apply published Founding Program pricing and possible extras to your firm's caseload.",
    ],
  },
  sample: {
    tabLabel: "Sample Deliverable",
    headline: "Request the ten-page simulated demand package (PDF)",
    subcopy:
      "Request the complete ten-page simulated Matter #2048 attorney transmittal PDF (August 28 updated draft, treatment timeline, and internal audit with selected source excerpts) sent privately for team review. No meeting required.",
    formHeading: "Request ten-page simulated PDF by email",
    submitLabel: "Request 10-page sample PDF",
    optionLabel: "Request ten-page simulated demand package (PDF)",
    formFirst: true,
    agenda: [
      "Brian McLeod reviews sample requests and sends the ten-page PDF privately.",
      "Inspect the revised August 28 draft ($13,060 verified specials) alongside selected source excerpts.",
      "Optionally schedule a 15-minute walkthrough after your pre-lit lead reviews it.",
    ],
  },
  security: {
    tabLabel: "Security & BAA",
    headline: "Request Security, BAA & CMS Materials",
    subcopy:
      "Obtain the current HIPAA BAA, tenant isolation architecture sheet, and Firm Policy Card workflow checklist from Prime Elixir LLC d/b/a Catena. No meeting required.",
    formHeading: "Where should we send the Security & BAA Packet?",
    submitLabel: "Send Security & BAA Packet",
    optionLabel: "Send Security, BAA & CMS Workflow Packet",
    formFirst: true,
    agenda: [
      "Review current BAA language, HIPAA safeguards, and zero-training assurances.",
      "Confirm pre-admission File 1 handoff rules, structured handoffs, portable folder returns, and any direct CMS connector scope before go-live.",
      "Optionally schedule a 15-minute technical walkthrough with Brian McLeod.",
    ],
  },
  loi: {
    tabLabel: "1-Page Founding LOI",
    headline: "Request 1-Page Founding Partner LOI",
    subcopy:
      "Review the plain-English one-page Founding Partner LOI from Prime Elixir LLC d/b/a Catena covering five Cohort 1 matters under published Founding Program terms and 12-month reorder rate protection from first live matter admission. No meeting required.",
    formHeading: "Where should we send the 1-Page Founding LOI?",
    submitLabel: "Request 1-Page Founding LOI",
    optionLabel: "Request 1-Page Founding Partner LOI (Cohort 1)",
    formFirst: true,
    agenda: [
      "Review non-binding Cohort 1 intent and mutual confidentiality during onboarding review.",
      "Confirm fixed delivery milestones and Month 6 handover options against published terms.",
      "Agree on a start window in writing after MSA, HIPAA BAA, and Firm Policy Card execution.",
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
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();
  const initialParam = searchParams.get("intent");

  const currentIntent: IntentKey = isIntentKey(initialParam)
    ? initialParam
    : "walkthrough";

  const setCurrentIntent = useCallback(
    (nextIntent: IntentKey) => {
      if (nextIntent === currentIntent && initialParam === nextIntent) {
        return;
      }
      const nextParams = new URLSearchParams(searchKey);
      nextParams.set("intent", nextIntent);
      window.history.pushState(null, "", `${pathname}?${nextParams.toString()}`);
    },
    [currentIntent, initialParam, pathname, searchKey],
  );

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
        if (currentIntent === "loi") {
          trackSiteEvent("loi_requested", { attribution: attr });
        }
        trackSiteEvent("async_inquiry_submitted", {
          request_type: currentIntent,
        });
        retryKeyRef.current = null;
        setSubmitState({
          kind: "success",
          text: `Inquiry received (${cfg.optionLabel}). Brian McLeod (${COMMERCIAL.contractingParty}) will respond directly to ${payload.email}.`,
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
          text: `Online form delivery is offline in this environment. Email Brian McLeod directly at ${CONTACT_EMAIL} (no automatic send occurred).`,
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

  const formColumn = (
    <div
      className="panel-surface panel-form-col"
      data-site-section="conversation-inquiry-form"
    >
      {currentIntent === "sample" ? (
        <>
          <SampleRequestForm
            source="conversation"
            heading={cfg.formHeading}
          />
          <div style={{ marginTop: "1.15rem" }}>
            <Link href="/records-to-demand" className="text-link-quiet">
              Inspect the public August 10 interim draft first
            </Link>
          </div>
        </>
      ) : (
        <>
          <h3>{cfg.formHeading}</h3>
          <p
            className="muted"
            style={{ marginTop: "0.45rem", fontSize: "var(--text-sm)" }}
          >
            Business contact details only.
          </p>

          {currentIntent === "loi" && (
            <div
              className="supporting-bill-card"
              style={{ marginTop: "0.9rem" }}
            >
              <p style={{ fontSize: "var(--text-sm)" }}>
                <strong>{COMMERCIAL.loiDisclosure}</strong>
              </p>
              <p
                className="muted"
                style={{ fontSize: "var(--text-sm)", marginTop: "0.45rem" }}
              >
                {COMMERCIAL.loiReadinessSummary}{" "}
                <Link className="text-link" href="/founding-firms#pricing">
                  See five-matter pricing and terms
                </Link>
              </p>
              <p
                className="data-mono muted"
                style={{ fontSize: "0.8125rem", marginTop: "0.45rem" }}
              >
                Contracting party: {COMMERCIAL.contractingParty}
              </p>
            </div>
          )}

          {currentIntent === "security" && (
            <p
              className="data-mono muted"
              style={{ fontSize: "0.8125rem", marginTop: "0.55rem" }}
            >
              Provided by {COMMERCIAL.contractingParty} · Pre-admission security
              review
            </p>
          )}

          <form className="form-grid" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="firm-name">Firm or organization</label>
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
                <option value="consultant-advisor">
                  Consultant / Advisor
                </option>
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
                    setSubmitState(null);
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
        </>
      )}
    </div>
  );

  const scheduleColumn = (
    <div
      className="panel-surface panel-schedule-col"
      data-site-section="conversation-schedule"
    >
      <h3>
        {cfg.formFirst
          ? "Optional: schedule a 15-minute walkthrough"
          : "Schedule a 15-minute call directly"}
      </h3>
      <p
        className="muted"
        style={{ marginTop: "0.45rem", fontSize: "var(--text-sm)" }}
      >
        {cfg.formFirst
          ? "No meeting is required to request this document. If helpful after reading, choose a 15-minute walkthrough below."
          : currentIntent === "five-matters"
            ? "Hosted on Microsoft Teams."
            : "Hosted on Microsoft Teams. Walk through one simulated file with Brian McLeod. No preparation, client details, or case files needed."}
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
          <span className="data-mono">Cal.com · Microsoft Teams</span>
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
            Choose a time on Cal.com
          </a>
          <a href={`mailto:${CONTACT_EMAIL}`} className="data-mono muted">
            {CONTACT_EMAIL}
          </a>
        </div>
      </div>

      <div style={{ marginTop: "1.5rem" }}>
        <h3>
          {currentIntent === "walkthrough"
            ? "Questions we answer in 15 minutes"
            : "What this covers"}
        </h3>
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
        <p className="booking-pricing-bar">
          Want to review published amounts before we talk?{" "}
          <Link className="text-link" href="/founding-firms#pricing">
            See five-matter pricing and terms
          </Link>
        </p>
      </div>
    </div>
  );

  return (
    <section className="hero-section subpage-hero">
      <div className="container">
        <div className="subpage-hero-top" data-site-section="conversation-intro">
          <p className="hero-category">
            Direct founder conversation · {COMMERCIAL.contractingParty}
          </p>
          <h1>{cfg.headline}</h1>
          <p className="hero-subcopy">{cfg.subcopy}</p>
          {(currentIntent === "walkthrough" ||
            currentIntent === "five-matters" ||
            currentIntent === "loi") && (
            <p className="booking-pricing-bar">
              <Link className="text-link" href="/founding-firms#pricing">
                See five-matter pricing and terms
              </Link>
            </p>
          )}
        </div>

        <div className="conversation-tabs-wrap">
          <div
            className="segmented-control conversation-tabs"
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

        <div className="conversation-grid">
          {cfg.formFirst ? (
            <>
              {formColumn}
              {scheduleColumn}
            </>
          ) : (
            <>
              {scheduleColumn}
              {formColumn}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
