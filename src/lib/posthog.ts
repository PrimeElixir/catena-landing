"use client";

import posthog from "posthog-js";
import type {
  GuideTelemetryContext,
  SiteTelemetryContext,
} from "@/lib/guide-telemetry";

const ENABLE_META_PIXEL = false;
const STORAGE_KEY = "catena_attribution_v1";
const ATTRIBUTION_KEYS = [
  "r",
  "ref",
  "qr_batch",
  "qr_firm",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
] as const;

function sanitizeTag(raw: string): string {
  return raw.trim().replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 64);
}

export function sanitizeRecipientTag(
  raw: string | null | undefined,
): string | undefined {
  if (!raw) return undefined;
  const cleaned = sanitizeTag(raw);
  if (!cleaned || !/^[a-zA-Z0-9._-]{1,64}$/.test(cleaned)) {
    return undefined;
  }
  return cleaned;
}

export function readUrlRecipientTag(): string | undefined {
  if (typeof window === "undefined") return undefined;
  const params = new URLSearchParams(window.location.search);
  return sanitizeRecipientTag(params.get("r") || params.get("ref"));
}

let initialized = false;
let currentRouteTag = "unknown";
let activeGuideContext: GuideTelemetryContext | null = null;
let activeSiteContext: SiteTelemetryContext | null = null;

export function setGuideContext(context: GuideTelemetryContext): void {
  activeSiteContext = null;
  activeGuideContext = { ...context };
}

export function clearGuideContext(expectedViewId?: string): void {
  if (
    expectedViewId &&
    activeGuideContext &&
    activeGuideContext.guide_view_id !== expectedViewId
  ) {
    return;
  }
  activeGuideContext = null;
}

export function getActiveGuideContext(): GuideTelemetryContext | null {
  return activeGuideContext ? { ...activeGuideContext } : null;
}

export function setSiteContext(context: SiteTelemetryContext): void {
  activeGuideContext = null;
  activeSiteContext = { ...context };
}

export function clearSiteContext(expectedViewId?: string): void {
  if (
    expectedViewId &&
    activeSiteContext &&
    activeSiteContext.site_view_id !== expectedViewId
  ) {
    return;
  }
  activeSiteContext = null;
}

export function getActiveSiteContext(): SiteTelemetryContext | null {
  return activeSiteContext ? { ...activeSiteContext } : null;
}

/**
 * Keep commercial reading (`site_*`) and Guides (`guide_*`) telemetry strictly
 * PostHog-only so they are never forwarded to Meta Pixel or external ad pixels.
 */
export function isPostHogOnlyEvent(eventName: string): boolean {
  return eventName.startsWith("site_") || eventName.startsWith("guide_");
}

declare global {
  interface Window {
    __catenaTelemetry?: Array<Record<string, unknown>>;
    fbq?: (...args: unknown[]) => void;
  }
}

function readQueryAttribution(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const incoming: Record<string, string> = {};
  for (const key of ATTRIBUTION_KEYS) {
    const val = params.get(key);
    if (val) {
      const cleaned = key === "r" || key === "ref" ? sanitizeTag(val) : val.trim().slice(0, 128);
      if (cleaned) incoming[key] = cleaned;
    }
  }
  return incoming;
}

export function getAttribution(): Record<string, string> {
  if (typeof window === "undefined") return {};
  let saved: Record<string, string> = {};
  try {
    saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "{}") as Record<
      string,
      string
    >;
  } catch {
    saved = {};
  }
  const fresh = readQueryAttribution();
  const merged = { ...saved, ...fresh };
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage unavailability
  }
  return merged;
}

const PRODUCTION_TELEMETRY_HOSTS = new Set([
  "www.catenaos.com",
  "catenaos.com",
]);

export function isProductionTelemetryHost(): boolean {
  if (typeof window === "undefined") return false;
  return PRODUCTION_TELEMETRY_HOSTS.has(window.location.hostname.toLowerCase());
}

/**
 * Lazily initialize PostHog on the client through the first-party `/ingest` proxy.
 * Safely returns false when `NEXT_PUBLIC_POSTHOG_KEY` is unset, on preview/local hosts,
 * or on the server (preventing preview traffic from polluting production analytics).
 */
export function initDemoPostHog(recipientTag?: string): boolean {
  if (typeof window === "undefined") return false;
  if (!isProductionTelemetryHost()) return false;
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
    if (currentId !== targetId) {
      posthog.identify(targetId, {
        recipient_tag: recipientTag,
      });
    }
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
  options?: { beacon?: boolean },
): void {
  if (!initialized || typeof window === "undefined") return;
  posthog.capture(
    event,
    properties,
    options?.beacon ? { transport: "sendBeacon" } : undefined,
  );
}

/**
 * Track marketing / interactive proof events via first-party `/ingest` PostHog
 * while keeping local telemetry buffer in `window.__catenaTelemetry`.
 * Meta Pixel remains strictly disabled until Cohort 1 reference exists.
 */
export function trackSiteEvent(
  eventName: string,
  props: Record<string, unknown> = {},
  options?: { beacon?: boolean },
): Record<string, unknown> {
  if (typeof window === "undefined") {
    return { event: eventName, ...props };
  }
  const routeTag =
    document.body?.dataset?.route || currentRouteTag || window.location.pathname;
  const attribution = getAttribution();
  const guideProps = activeGuideContext ? { ...activeGuideContext } : {};
  const siteProps =
    !activeGuideContext && activeSiteContext ? { ...activeSiteContext } : {};
  const payload: Record<string, unknown> = {
    event: eventName,
    route: routeTag,
    timestamp: new Date().toISOString(),
    ...attribution,
    ...guideProps,
    ...siteProps,
    ...props,
  };

  if (!Array.isArray(window.__catenaTelemetry)) {
    window.__catenaTelemetry = [];
  }
  window.__catenaTelemetry.push(payload);

  captureDemoEvent(eventName, payload, options);

  if (
    ENABLE_META_PIXEL &&
    !isPostHogOnlyEvent(eventName) &&
    typeof window.fbq === "function"
  ) {
    window.fbq("trackCustom", eventName, { route: routeTag });
  }

  return payload;
}

export function initSitePostHog(
  routeTag: string,
  extraPageProps: Record<string, unknown> = {},
  options: {
    preserveGuideContext?: boolean;
    preserveSiteContext?: boolean;
    recipientTag?: string;
  } = {},
): void {
  if (typeof window === "undefined") return;
  if (!options.preserveGuideContext) {
    clearGuideContext();
  }
  if (!options.preserveSiteContext) {
    clearSiteContext();
  }
  currentRouteTag = routeTag;
  if (document.body) {
    document.body.dataset.route = routeTag;
  }
  initDemoPostHog(options.recipientTag);
  const attribution = getAttribution();
  if (Object.keys(attribution).length > 0 && initialized) {
    posthog.register(attribution);
  }
  trackSiteEvent("page_viewed", {
    path: window.location.pathname,
    ...extraPageProps,
  });
}
