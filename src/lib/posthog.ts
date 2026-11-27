"use client";

import posthog from "posthog-js";

let initialized = false;

/**
 * Lazily initialize PostHog on the client through the first-party `/ingest` proxy.
 * Safely returns false when `NEXT_PUBLIC_POSTHOG_KEY` is unset or on the server.
 */
export function initDemoPostHog(recipientTag?: string): boolean {
  if (typeof window === "undefined") return false;
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();
  if (!key) return false;

  if (!initialized) {
    const rawHost = (
      process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com"
    ).trim();
    const uiHost = rawHost.includes("eu.")
      ? "https://eu.posthog.com"
      : "https://us.posthog.com";

    posthog.init(key, {
      api_host: "/ingest",
      ui_host: uiHost,
      person_profiles: "identified_only",
      capture_pageview: false,
      capture_pageleave: false,
      autocapture: false,
      persistence: "localStorage+cookie",
    });
    initialized = true;
  }

  if (recipientTag) {
    posthog.identify(`recipient:${recipientTag}`, {
      recipient_tag: recipientTag,
    });
    posthog.register({ recipient_tag: recipientTag });
  }

  return true;
}

/**
 * Capture a demo telemetry event if PostHog is initialized.
 * Supports `sendBeacon` transport for pagehide/visibility flushes.
 */
export function captureDemoEvent(
  event: string,
  properties: Record<string, unknown>,
  options?: { beacon?: boolean }
): void {
  if (!initialized || typeof window === "undefined") return;
  posthog.capture(
    event,
    properties,
    options?.beacon ? { transport: "sendBeacon" } : undefined
  );
}
