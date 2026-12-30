export interface CommercialSectionDefinition {
  readonly id: string;
  readonly label: string;
}

export interface CommercialRouteMetadata {
  readonly route: string;
  readonly canonicalPath: string;
  readonly pageVersion: string;
  readonly surface: "commercial" | "demo" | "tool" | "counsel_draft";
  readonly trackEngagement: boolean;
  readonly trackScrollDepth: boolean;
  readonly playbackSeparated?: boolean;
  readonly notes?: string;
  readonly sections: readonly CommercialSectionDefinition[];
}

export const COMMERCIAL_PAGE_VERSION = "v1" as const;

/**
 * Canonical route and section registry for commercial site telemetry (v1).
 *
 * - Guides routes (`/guides`, `/guides/*`) are intentionally excluded and
 *   measured separately via `GuideIndexTelemetry` / `GuideArticleTelemetry`.
 * - `/founding-firms` preserves its existing `founding-cohort` route tag for
 *   continuity with PostHog Commercial Site dashboard `2562218`.
 * - Counsel-gated `noindex` comparison drafts (`/vs-evenup`, `/vs-finch`) keep
 *   `trackEngagement: false` and remain 404 in production.
 */
export const COMMERCIAL_ROUTES: Readonly<
  Record<string, CommercialRouteMetadata>
> = {
  home: {
    route: "home",
    canonicalPath: "/",
    pageVersion: COMMERCIAL_PAGE_VERSION,
    surface: "commercial",
    trackEngagement: true,
    trackScrollDepth: true,
    playbackSeparated: true,
    notes:
      "Background silent film preview loop does not pause reading time; FilmModal video playback and modal overlays are kept separate from page section visibility and active_seconds.",
    sections: [
      { id: "home-hero", label: "Hero and Morning Glance" },
      { id: "home-film-preview", label: "90-second film preview" },
      { id: "home-bill-to-draft", label: "Bill-to-draft proof and accordions" },
      { id: "home-lifecycle-scope", label: "Pre-litigation lifecycle and scope" },
      { id: "home-roles", label: "Buyer roles grid" },
      { id: "home-founding-offer", label: "Founding five-matter offer summary" },
      { id: "home-faq", label: "Homepage FAQ" },
      { id: "home-closing", label: "Founder credibility and closing CTA" },
    ],
  },
  "records-to-demand": {
    route: "records-to-demand",
    canonicalPath: "/records-to-demand",
    pageVersion: COMMERCIAL_PAGE_VERSION,
    surface: "commercial",
    trackEngagement: true,
    trackScrollDepth: true,
    notes:
      "Distinguishes the interactive binder, August 28 sample PDF request, supporting scenarios, and operating scope separately from tab clicks, scenario switches, and form submissions.",
    sections: [
      { id: "rtd-hero", label: "Operating brief intro" },
      { id: "rtd-binder", label: "Matter #2048 interactive binder" },
      {
        id: "rtd-sample-request",
        label: "August 28 update and sample PDF request",
      },
      {
        id: "rtd-supporting-examples",
        label: "Supporting simulated scenarios",
      },
      { id: "rtd-operating-scope", label: "Operating scope boundaries" },
    ],
  },
  "founding-cohort": {
    route: "founding-cohort",
    canonicalPath: "/founding-firms",
    pageVersion: COMMERCIAL_PAGE_VERSION,
    surface: "commercial",
    trackEngagement: true,
    trackScrollDepth: true,
    notes:
      "Preserves existing route tag 'founding-cohort' for PostHog Commercial Site dashboard continuity.",
    sections: [
      { id: "founding-hero-terms", label: "Cohort 1 hero and pricing terms" },
      { id: "founding-milestones", label: "30/30/40 milestone billing" },
      {
        id: "founding-comparison-terms",
        label: "Drafting comparison and commercial disclosures",
      },
      {
        id: "founding-baseline-inventory",
        label: "7-10 day baseline inventory",
      },
      { id: "founding-responsibilities", label: "Responsibilities split" },
    ],
  },
  coexistence: {
    route: "coexistence",
    canonicalPath: "/coexistence",
    pageVersion: COMMERCIAL_PAGE_VERSION,
    surface: "commercial",
    trackEngagement: true,
    trackScrollDepth: true,
    sections: [
      { id: "coexistence-stack", label: "CMS and stack coexistence" },
      {
        id: "coexistence-client-checkins",
        label: "Client relationships and zero-PHI check-ins",
      },
    ],
  },
  security: {
    route: "security",
    canonicalPath: "/security",
    pageVersion: COMMERCIAL_PAGE_VERSION,
    surface: "commercial",
    trackEngagement: true,
    trackScrollDepth: true,
    sections: [
      { id: "security-gates", label: "Pre-work authorization gates" },
      {
        id: "security-controls-matrix",
        label: "Security and bar governance controls matrix",
      },
      {
        id: "security-engagement-disclosures",
        label: "Engagement controls and CMS workflows",
      },
      {
        id: "security-attorney-boundary",
        label: "Attorney-only legal judgment boundary and review CTA",
      },
    ],
  },
  conversation: {
    route: "conversation",
    canonicalPath: "/conversation",
    pageVersion: COMMERCIAL_PAGE_VERSION,
    surface: "commercial",
    trackEngagement: true,
    trackScrollDepth: true,
    notes:
      "Measures visible conversation header, scheduling panel, and inquiry form separately from Cal.com clicks and form submissions. On tall desktop viewports with no scroll overflow, site_scroll_depth does not fire artificially.",
    sections: [
      { id: "conversation-intro", label: "Conversation track intro and tabs" },
      { id: "conversation-schedule", label: "Direct founder scheduling" },
      { id: "conversation-inquiry-form", label: "Written inquiry or request form" },
    ],
  },
  hiring: {
    route: "hiring",
    canonicalPath: "/hiring",
    pageVersion: COMMERCIAL_PAGE_VERSION,
    surface: "commercial",
    trackEngagement: true,
    trackScrollDepth: true,
    sections: [
      { id: "hiring-hero", label: "Hiring decision hero" },
      { id: "hiring-five-files", label: "Five files in progress board" },
      { id: "hiring-ownership", label: "Ownership while hiring" },
      { id: "hiring-delivery-stages", label: "Delivery stages and scope" },
      { id: "hiring-faq", label: "Hiring FAQ" },
      { id: "hiring-closing", label: "Hiring closing CTA" },
    ],
  },
  privacy: {
    route: "privacy",
    canonicalPath: "/privacy",
    pageVersion: COMMERCIAL_PAGE_VERSION,
    surface: "commercial",
    trackEngagement: true,
    trackScrollDepth: true,
    sections: [
      { id: "privacy-overview", label: "Privacy notice overview" },
      { id: "privacy-disclosures", label: "Plain-language privacy disclosures" },
    ],
  },
  "managed-pre-litigation-services": {
    route: "managed-pre-litigation-services",
    canonicalPath: "/managed-pre-litigation-services",
    pageVersion: "v3",
    surface: "commercial",
    trackEngagement: true,
    trackScrollDepth: true,
    notes:
      "v3 managed pre-litigation commercial page: hero with Matter #2048 reconciliation card, dark interactive 3-scenario evidence showcase (#2048/#2104/#1894), Day 7-10 deliverables and 5-row baseline inventory, consolidated responsibilities split, qualified 5-row comparison matrix, and isolated five-matter founding offer (managed-how-to-start) with reversed closing CTA hierarchy.",
    sections: [
      {
        id: "managed-hero",
        label: "Managed pre-litigation hero and Matter #2048 reconciliation card",
      },
      {
        id: "managed-simulated-example",
        label: "Interactive evidence: simulated #2048, #2104, and #1894 audit log",
      },
      {
        id: "managed-deliverables",
        label: "Your first inventory in 7-10 days and 5-row baseline table",
      },
      {
        id: "managed-firm-boundaries",
        label: "Where Catena works and where we stop",
      },
      {
        id: "managed-options-comparison",
        label: "Service comparison matrix: retrieval, drafting, or Catena",
      },
      {
        id: "managed-how-to-start",
        label: "How to start: isolated five-matter founding offer and closing CTAs",
      },
    ],
  },
  "personal-injury-demand-preparation": {
    route: "personal-injury-demand-preparation",
    canonicalPath: "/personal-injury-demand-preparation",
    pageVersion: "v3",
    surface: "commercial",
    trackEngagement: true,
    trackScrollDepth: true,
    notes:
      "v3 demand preparation commercial page: hero with August 28 simulated draft excerpt and default-open Ex. D citation, interactive 4-tab August 28 DemandBinder (attributed to demand_preparation), dated August 10 -> August 20 -> August 28 reconciliation dark band, 3-column readiness, concise responsibilities split, and isolated non-nested demand-prep-offer card with reversed closing CTAs.",
    sections: [
      {
        id: "demand-prep-hero",
        label: "Demand preparation hero and August 28 simulated draft excerpt",
      },
      {
        id: "demand-prep-deliverables",
        label: "Interactive August 28 Matter #2048 demand package binder",
      },
      {
        id: "demand-prep-matter-2048-trace",
        label: "Dated reconciliation: August 10 to August 20 to August 28",
      },
      {
        id: "demand-prep-readiness",
        label: "Three-stage readiness progression and Day 7-10 inventory boundary",
      },
      {
        id: "demand-prep-attorney-boundary",
        label: "Who approves the demand: Catena vs. your firm",
      },
      {
        id: "demand-prep-offer",
        label: "Isolated five-matter managed offer and closing CTAs",
      },
    ],
  },
  "tool-one-charge-worksheet": {
    route: "tool-one-charge-worksheet",
    canonicalPath: "/tools/one-charge-worksheet",
    pageVersion: COMMERCIAL_PAGE_VERSION,
    surface: "tool",
    trackEngagement: true,
    trackScrollDepth: true,
    notes:
      "Ungated blank 1-page PDF worksheet tool. Tracks eligible page visits, bounded traffic_source_class (no raw referrers), deliberate download activations, and verified HTTP PDF responses separately without ever inferring disk saves.",
    sections: [
      {
        id: "worksheet-hero",
        label: "One charge, two documents hero and ungated PDF download",
      },
      {
        id: "worksheet-three-steps",
        label: "Three-step 15-minute source comparison workflow",
      },
      {
        id: "worksheet-privacy-boundary",
        label: "Firm-system privacy guidance and closing download",
      },
    ],
  },
  "demo-shell-make-time": {
    route: "demo-shell-make-time",
    canonicalPath: "/demo/shell-make-time",
    pageVersion: COMMERCIAL_PAGE_VERSION,
    surface: "demo",
    trackEngagement: true,
    trackScrollDepth: true,
    playbackSeparated: true,
    notes:
      "Tracks non-player framing and CTA content separately from BareDemoPlayer video events and playback time. On desktop viewports where the single-screen player fits within 100dvh without scroll overflow, site_scroll_depth does not apply.",
    sections: [
      { id: "demo-intro", label: "Film title and framing" },
      { id: "demo-context-cta", label: "Disclosure, founder bio, and walkthrough CTA" },
    ],
  },
  "demo-catenamonday": {
    route: "demo-catenamonday",
    canonicalPath: "/demo/catenamonday",
    pageVersion: COMMERCIAL_PAGE_VERSION,
    surface: "demo",
    trackEngagement: true,
    trackScrollDepth: true,
    playbackSeparated: true,
    notes:
      "Covers /demo/catenamonday and public aliases (/demo, /catenamonday, /demo-catenamonday). Keeps BareDemoPlayer video events and playback time separate from page content tracking; scroll depth applies only when content overflows the viewport.",
    sections: [
      { id: "demo-intro", label: "Walkthrough title and framing" },
      { id: "demo-context-cta", label: "Disclosure, founder bio, and walkthrough CTA" },
    ],
  },
  "vs-evenup": {
    route: "vs-evenup",
    canonicalPath: "/vs-evenup",
    pageVersion: COMMERCIAL_PAGE_VERSION,
    surface: "counsel_draft",
    trackEngagement: false,
    trackScrollDepth: false,
    notes: "Counsel-gated noindex draft (404 in production). Engagement tracking disabled.",
    sections: [],
  },
  "vs-finch": {
    route: "vs-finch",
    canonicalPath: "/vs-finch",
    pageVersion: COMMERCIAL_PAGE_VERSION,
    surface: "counsel_draft",
    trackEngagement: false,
    trackScrollDepth: false,
    notes: "Counsel-gated noindex draft (404 in production). Engagement tracking disabled.",
    sections: [],
  },
};

export function getCommercialRouteMetadata(
  route: string,
): CommercialRouteMetadata | null {
  return COMMERCIAL_ROUTES[route] ?? null;
}
