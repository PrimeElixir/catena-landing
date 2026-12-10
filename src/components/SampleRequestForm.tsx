"use client";

import { useRef, useState, type FormEvent } from "react";
import { COMMERCIAL } from "@/data/commercial";
import { CONTACT_EMAIL } from "@/lib/booking";
import { getAttribution, trackSiteEvent } from "@/lib/posthog";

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

const SAMPLE_OPTION_LABEL = "Request ten-page simulated demand package (PDF)";

export function SampleRequestForm({
  source,
  heading = "Request Sample Deliverable (10-Page Simulated PDF)",
}: {
  source: "brief" | "conversation";
  heading?: string;
}) {
  const [email, setEmail] = useState("");
  const [firm, setFirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<{
    kind: "success" | "fallback" | "error";
    text: string;
    mailtoHref?: string;
  } | null>(null);

  const retryKeyRef = useRef<{ signature: string; key: string } | null>(null);

  const buildSampleMailto = (cleanEmail: string, cleanFirm: string): string => {
    const subject = encodeURIComponent(`Catena inquiry: ${SAMPLE_OPTION_LABEL}`);
    const body = encodeURIComponent(
      [
        `Work email: ${cleanEmail}`,
        `Firm or consultancy: ${cleanFirm}`,
        `Track: ${SAMPLE_OPTION_LABEL}`,
      ].join("\n"),
    );
    return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const cleanEmail = email.trim();
    const cleanFirm = firm.trim();
    if (!cleanEmail || !cleanEmail.includes("@") || cleanFirm.length < 2) {
      setSubmitState({
        kind: "error",
        text: "Please enter both a valid work email and your firm or consultancy name.",
      });
      return;
    }

    const payload = {
      email: cleanEmail,
      firm: cleanFirm,
      intent: "sample" as const,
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
      };

      const attr = getAttribution();

      if (response.ok && body.success) {
        trackSiteEvent("sample_deliverable_requested", {
          source,
          attribution: attr,
        });
        retryKeyRef.current = null;
        setSubmitState({
          kind: "success",
          text: "Request received. We\u2019ll review it and follow up by email.",
        });
        return;
      }

      if (response.status === 503 && body.code === "contact_unavailable") {
        trackSiteEvent("async_inquiry_fallback_mailto", {
          request_type: "sample",
          source,
        });
        setSubmitState({
          kind: "fallback",
          text: `Online form delivery is offline in this environment. Email ${CONTACT_EMAIL} directly below (no automatic send occurred).`,
          mailtoHref: buildSampleMailto(cleanEmail, cleanFirm),
        });
        return;
      }

      setSubmitState({
        kind: "error",
        text:
          body.message ||
          `We could not confirm delivery. Retry below or email ${CONTACT_EMAIL}.`,
        mailtoHref: buildSampleMailto(cleanEmail, cleanFirm),
      });
    } catch {
      setSubmitState({
        kind: "error",
        text: `Network error sending your request. Retry below or email ${CONTACT_EMAIL}.`,
        mailtoHref: buildSampleMailto(cleanEmail, cleanFirm),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div data-sample-form={source}>
      <h3>{heading}</h3>
      <p
        style={{ marginTop: "0.55rem", fontSize: "var(--text-sm)" }}
      >
        Request the ten-page simulated demand package. Read the draft letter,
        treatment timeline and internal audit with selected source excerpts. We
        review requests and follow up by email. No meeting required.
      </p>
      <p
        className="muted"
        style={{ marginTop: "0.45rem", fontSize: "var(--text-sm)" }}
      >
        Reviewed by Brian McLeod ({COMMERCIAL.contractingParty}). Business
        contact details only. Do not include client names, patient identities,
        or matter details.
      </p>

      <form className="form-grid" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor={`sample-email-${source}`}>Work email</label>
          <input
            id={`sample-email-${source}`}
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
          <label htmlFor={`sample-firm-${source}`}>
            Firm or consultancy name
          </label>
          <input
            id={`sample-firm-${source}`}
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

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? "Sending..." : "Request 10-page sample PDF"}
        </button>
      </form>

      {submitState && (
        <div
          className={`form-confirm ${submitState.kind !== "success" ? "is-fallback" : ""}`}
          role="status"
          aria-live="polite"
        >
          <p>{submitState.text}</p>
          {submitState.mailtoHref && (
            <p style={{ marginTop: "0.5rem" }}>
              <a
                href={submitState.mailtoHref}
                className="text-link-quiet"
                onClick={() =>
                  trackSiteEvent("sample_fallback_mailto_clicked", { source })
                }
              >
                Open pre-addressed email to {CONTACT_EMAIL}
              </a>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
