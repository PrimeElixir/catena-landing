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
      capture_performance: false,
      capture_dead_clicks: false,
      capture_exceptions: false,
      enable_heatmaps: false,
      disable_session_recording: true,
      disable_surveys: true,
      disable_product_tours: true,
      disable_conversations: true,
      disable_external_dependency_loading: true,
      advanced_disable_flags: true,
      advanced_disable_feature_flags: true,
      advanced_disable_feature_flags_on_first_load: true,
      advanced_disable_toolbar_metrics: true,
      request_batching: true,
      request_queue_config: { flush_interval_ms: 10000 },
      persistence: "localStorage+cookie",
    });
    initialized = true;
  }

  if (recipientTag) {
    const targetId = `recipient:${recipientTag}`;
    const currentId = posthog.get_distinct_id();
    if (
      currentId &&
      currentId.startsWith("recipient:") &&
      currentId !== targetId
    ) {
      posthog.reset();
    }
    posthog.identify(targetId, {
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
