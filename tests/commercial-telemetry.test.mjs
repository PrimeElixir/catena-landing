import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  COMMERCIAL_PAGE_VERSION,
  COMMERCIAL_ROUTES,
  getCommercialRouteMetadata,
} from "../src/data/commercial-telemetry.ts";
import { GUIDE_1_META } from "../src/data/guide-demand-readiness.ts";
import {
  createGuideViewId,
  createSiteViewId,
  SitePageTracker,
} from "../src/lib/guide-telemetry.ts";
import {
  clearGuideContext,
  clearSiteContext,
  getActiveGuideContext,
  getActiveSiteContext,
  initSitePostHog,
  isPostHogOnlyEvent,
  isProductionTelemetryHost,
  readUrlRecipientTag,
  sanitizeRecipientTag,
  setGuideContext,
  setSiteContext,
  trackSiteEvent,
} from "../src/lib/posthog.ts";
import {
  handleSamePageAnchorClick,
  isSamePageAnchorTarget,
  isScrollbarPointerEvent,
  isUserScrollKeyEvent,
  measureCommercialViewport,
} from "../src/lib/site-telemetry.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function readRepoFile(relPath) {
  return readFileSync(path.join(ROOT, relPath), "utf8");
}

function createMockBus(context) {
  const events = [];
  const emit = (eventName, props = {}, options) => {
    events.push({
      event: eventName,
      props: { ...context, ...props },
      beacon: Boolean(options?.beacon),
    });
  };
  return { events, emit };
}

test("commercial telemetry registry matches every instrumented commercial and demo route and keeps Guides and counsel drafts separate", () => {
  const routeSourceMap = {
    home: [
      "src/app/page.tsx",
      "src/components/HomeExperience.tsx",
      "src/components/FilmPreviewSection.tsx",
    ],
    "records-to-demand": ["src/app/records-to-demand/page.tsx"],
    "founding-cohort": ["src/app/founding-firms/page.tsx"],
    coexistence: ["src/app/coexistence/page.tsx"],
    security: ["src/app/security/page.tsx"],
    conversation: [
      "src/app/conversation/page.tsx",
      "src/components/ConversationDesk.tsx",
    ],
    hiring: ["src/app/hiring/page.tsx"],
    privacy: ["src/app/privacy/page.tsx"],
    "managed-pre-litigation-services": [
      "src/app/managed-pre-litigation-services/page.tsx",
    ],
    "personal-injury-demand-preparation": [
      "src/app/personal-injury-demand-preparation/page.tsx",
    ],
    "tool-one-charge-worksheet": [
      "src/app/tools/one-charge-worksheet/page.tsx",
    ],
    "demo-shell-make-time": [
      "src/lib/demos.tsx",
      "src/components/BareDemoPlayer.tsx",
    ],
    "demo-catenamonday": [
      "src/lib/demos.tsx",
      "src/components/BareDemoPlayer.tsx",
    ],
  };

  const expectedRoutePageVersions = {
    "managed-pre-litigation-services": "v3",
    "personal-injury-demand-preparation": "v3",
  };

  for (const [route, files] of Object.entries(routeSourceMap)) {
    const meta = getCommercialRouteMetadata(route);
    assert.ok(meta, `Missing commercial metadata for route ${route}`);
    assert.equal(meta.trackEngagement, true);
    assert.equal(
      meta.pageVersion,
      expectedRoutePageVersions[route] ?? COMMERCIAL_PAGE_VERSION,
    );

    const combinedSrc = files.map(readRepoFile).join("\n");
    if (!route.startsWith("demo-")) {
      assert.ok(
        combinedSrc.includes(`RouteTelemetry route="${route}"`),
        `${route} must mount <RouteTelemetry route="${route}" />`,
      );
    } else {
      assert.ok(
        combinedSrc.includes("RouteTelemetry route={`demo-${spec.slug}`}"),
        "DemoWatchPage must mount RouteTelemetry with demo-${spec.slug}",
      );
      assert.ok(
        combinedSrc.includes('data-playback-separate="true"'),
        "BareDemoPlayer video must mark data-playback-separate='true'",
      );
    }

    assert.ok(
      meta.sections.length >= 2,
      `Route ${route} should define at least 2 stable sections`,
    );

    const seenIds = new Set();
    for (const sec of meta.sections) {
      assert.equal(
        seenIds.has(sec.id),
        false,
        `Duplicate section_id ${sec.id} on ${route}`,
      );
      seenIds.add(sec.id);
      assert.ok(
        combinedSrc.includes(`data-site-section="${sec.id}"`),
        `Source for ${route} missing data-site-section="${sec.id}"`,
      );
    }
  }

  // Records-to-Demand must explicitly distinguish binder, sample request, examples, and scope
  const rtdSectionIds = COMMERCIAL_ROUTES["records-to-demand"].sections.map(
    (s) => s.id,
  );
  assert.deepEqual(rtdSectionIds, [
    "rtd-hero",
    "rtd-binder",
    "rtd-sample-request",
    "rtd-supporting-examples",
    "rtd-operating-scope",
  ]);

  // Guides pages must remain strictly excluded from commercial RouteTelemetry
  for (const guideFile of [
    "src/app/guides/page.tsx",
    "src/app/guides/personal-injury-demand-letter-checklist/page.tsx",
  ]) {
    const src = readRepoFile(guideFile);
    assert.equal(src.includes("<RouteTelemetry"), false);
    assert.equal(src.includes("data-site-section"), false);
  }

  // Counsel-gated drafts stay gated, noindex, and engagement-disabled
  for (const route of ["vs-evenup", "vs-finch"]) {
    const meta = getCommercialRouteMetadata(route);
    assert.ok(meta);
    assert.equal(meta.surface, "counsel_draft");
    assert.equal(meta.trackEngagement, false);
    const pageSrc = readRepoFile(`src/app/${route}/page.tsx`);
    assert.ok(pageSrc.includes("robots: { index: false, follow: false }"));
    assert.ok(pageSrc.includes("notFound()"));
  }
});

test("normal scroll emits 25/50/75/100 once each, qualifies 2s visible sections, and deduplicates repeat scrolling", () => {
  const sectionIds = COMMERCIAL_ROUTES.home.sections.map((s) => s.id);
  const ctx = {
    route: "home",
    page_version: "v1",
    site_view_id: createSiteViewId(),
  };
  const { events, emit } = createMockBus(ctx);
  const t0 = 1_000_000;

  const tracker = new SitePageTracker({
    sectionIds,
    emit,
    initialNowMs: t0,
  });

  let now = t0;
  for (let y = 0; y <= 6500; y += 500) {
    now += 800;
    const idx = Math.min(
      sectionIds.length - 1,
      Math.floor((y / 6500) * sectionIds.length),
    );
    tracker.observeViewport(
      {
        scrollY: y,
        viewportHeight: 900,
        articleTop: 72 - y,
        articleHeight: 7200,
        visibleSections: [
          { id: sectionIds[idx], visiblePx: 520, visibleRatio: 0.7 },
        ],
      },
      now,
      { isScrollEvent: y > 0 },
    );
    now += 2100;
    tracker.tick(now);
  }

  // Repeat scrolling back up to home-roles for 2.2s updates last_section to home-roles
  // without emitting duplicate site_section_viewed or site_scroll_depth events
  for (const y of [3200, 1000, 3200]) {
    now += 600;
    tracker.observeViewport(
      {
        scrollY: y,
        viewportHeight: 900,
        articleTop: 72 - y,
        articleHeight: 7200,
        visibleSections: [
          { id: "home-roles", visiblePx: 500, visibleRatio: 0.65 },
        ],
      },
      now,
      { isScrollEvent: true },
    );
    now += 2200;
    tracker.tick(now);
  }

  tracker.emitExitSummary(now + 400, { endReason: "route_change" });

  assert.deepEqual(
    events
      .filter((e) => e.event === "site_scroll_depth")
      .map((e) => e.props.percent),
    [25, 50, 75, 100],
  );

  const viewedSections = events
    .filter((e) => e.event === "site_section_viewed")
    .map((e) => e.props.section_id);
  assert.equal(new Set(viewedSections).size, viewedSections.length);
  assert.ok(viewedSections.includes("home-hero"));
  assert.ok(viewedSections.includes("home-closing"));

  const summaries = events.filter((e) => e.event === "site_read_summary");
  assert.equal(summaries.length, 1);
  assert.equal(summaries[0].props.max_percent, 100);
  assert.equal(summaries[0].props.end_reason, "route_change");
  assert.equal(summaries[0].props.last_section, "home-roles");
  assert.ok(Number(summaries[0].props.active_seconds) > 25);
});

test("Correction 1: revisit to binder updates last_section after >=2s without duplicate reach event; <2s return keeps prior section", () => {
  const sectionIds = COMMERCIAL_ROUTES["records-to-demand"].sections.map(
    (s) => s.id,
  );
  const { events, emit } = createMockBus({
    route: "records-to-demand",
    page_version: "v1",
    site_view_id: createSiteViewId(),
  });
  const t0 = 1_500_000;

  const tracker = new SitePageTracker({
    sectionIds,
    emit,
    initialNowMs: t0,
  });

  // Stay on rtd-binder for 3s
  tracker.observeViewport(
    {
      scrollY: 200,
      viewportHeight: 900,
      articleTop: -128,
      articleHeight: 4800,
      visibleSections: [{ id: "rtd-binder", visiblePx: 600, visibleRatio: 0.6 }],
    },
    t0,
    { isScrollEvent: false },
  );
  tracker.tick(t0 + 3000);

  // Move to rtd-sample-request for 3s
  tracker.observeViewport(
    {
      scrollY: 1200,
      viewportHeight: 900,
      articleTop: -1128,
      articleHeight: 4800,
      visibleSections: [
        { id: "rtd-sample-request", visiblePx: 600, visibleRatio: 0.7 },
      ],
    },
    t0 + 3500,
    { isScrollEvent: true },
  );
  tracker.tick(t0 + 6500);
  assert.equal(tracker.getSnapshot(t0 + 6500).lastSection, "rtd-sample-request");

  // Brief return (<2s) to rtd-binder -> last_section stays rtd-sample-request
  tracker.observeViewport(
    {
      scrollY: 250,
      viewportHeight: 900,
      articleTop: -178,
      articleHeight: 4800,
      visibleSections: [{ id: "rtd-binder", visiblePx: 600, visibleRatio: 0.6 }],
    },
    t0 + 7000,
    { isScrollEvent: true },
  );
  tracker.tick(t0 + 8500);
  assert.equal(tracker.getSnapshot(t0 + 8500).lastSection, "rtd-sample-request");

  // Stay past 2s (3s total revisit on rtd-binder) -> last_section updates to rtd-binder, still 1 reach event each
  tracker.tick(t0 + 10_000);
  tracker.emitExitSummary(t0 + 10_000, { endReason: "pagehide", beacon: true });

  assert.deepEqual(
    events
      .filter((e) => e.event === "site_section_viewed")
      .map((e) => e.props.section_id),
    ["rtd-binder", "rtd-sample-request"],
  );
  const summary = events.find((e) => e.event === "site_read_summary");
  assert.ok(summary);
  assert.equal(summary.props.last_section, "rtd-binder");
});

test("Correction 2: scroll while hidden, blurred, or obscured emits zero milestones and returning never fills skipped content", () => {
  const sectionIds = COMMERCIAL_ROUTES.home.sections.map((s) => s.id);
  const { events, emit } = createMockBus({
    route: "home",
    page_version: "v1",
    site_view_id: createSiteViewId(),
  });
  const t0 = 1_800_000;

  const tracker = new SitePageTracker({
    sectionIds,
    emit,
    initialNowMs: t0,
    initialVisible: false,
    initialFocused: true,
  });

  // Six scroll movements while hidden from top to bottom -> 0 milestones, 0 active_seconds
  for (let i = 0; i < 6; i += 1) {
    const y = i * 1000;
    tracker.observeViewport(
      {
        scrollY: y,
        viewportHeight: 900,
        articleTop: 72 - y,
        articleHeight: 6000,
        visibleSections: [
          { id: sectionIds[Math.min(i, sectionIds.length - 1)], visiblePx: 500, visibleRatio: 0.6 },
        ],
      },
      t0 + i * 500,
      { isScrollEvent: true },
    );
  }
  assert.equal(
    events.filter((e) => e.event === "site_scroll_depth").length,
    0,
  );
  assert.equal(tracker.getSnapshot(t0 + 3000).activeSeconds, 0);

  // Become visible at bottom (y=5000) and scroll organically one small step to y=5200
  // Must NOT sweep/fill skipped content from 0..5000!
  tracker.setVisibility(true, t0 + 4000);
  tracker.observeViewport(
    {
      scrollY: 5200,
      viewportHeight: 900,
      articleTop: 72 - 5200,
      articleHeight: 6000,
      visibleSections: [{ id: "home-closing", visiblePx: 500, visibleRatio: 0.8 }],
    },
    t0 + 4500,
    { isScrollEvent: true },
  );

  const depthPercents = events
    .filter((e) => e.event === "site_scroll_depth")
    .map((e) => e.props.percent);
  assert.equal(depthPercents.includes(50), false);
  assert.equal(depthPercents.includes(75), false);
  assert.equal(depthPercents.includes(100), false);

  // Also verify blurred movement produces zero depth
  tracker.setFocus(false, t0 + 5000);
  tracker.observeViewport(
    {
      scrollY: 2000,
      viewportHeight: 900,
      articleTop: 72 - 2000,
      articleHeight: 6000,
      visibleSections: [{ id: "home-roles", visiblePx: 500, visibleRatio: 0.7 }],
    },
    t0 + 5500,
    { isScrollEvent: true },
  );
  tracker.emitExitSummary(t0 + 6000, { endReason: "pagehide", beacon: true });
  const summary = events.find((e) => e.event === "site_read_summary");
  assert.ok(summary);
  assert.ok(Number(summary.props.max_percent) < 50);
  assert.equal(summary.props.active_seconds, 1);
});

test("Correction 3: active clock pauses behind an open dialog and resumes after dismissing paused or playing film without pause event", () => {
  const sectionIds = COMMERCIAL_ROUTES.home.sections.map((s) => s.id);
  const { events, emit } = createMockBus({
    route: "home",
    page_version: "v1",
    site_view_id: createSiteViewId(),
  });
  const t0 = 1_900_000;

  const tracker = new SitePageTracker({
    sectionIds,
    emit,
    initialNowMs: t0,
  });

  // 3 visible seconds on home-hero
  tracker.observeViewport(
    {
      scrollY: 0,
      viewportHeight: 900,
      articleTop: 72,
      articleHeight: 6000,
      isObscured: false,
      visibleSections: [{ id: "home-hero", visiblePx: 500, visibleRatio: 0.8 }],
    },
    t0,
    { isScrollEvent: false },
  );
  tracker.tick(t0 + 3000);

  // 12 seconds behind a full-screen dialog (video paused / ProofDrawer open) -> clock must pause!
  tracker.observeViewport(
    {
      scrollY: 0,
      viewportHeight: 900,
      articleTop: 72,
      articleHeight: 6000,
      isObscured: true,
      visibleSections: [],
    },
    t0 + 3000,
    { isScrollEvent: false },
  );
  tracker.tick(t0 + 15_000);
  assert.equal(tracker.getSnapshot(t0 + 15_000).activeSeconds, 3);

  // Video starts playing inside FilmModal, then modal is dismissed and <video> removed before pause event fires
  tracker.setMediaPlaying(true, t0 + 15_000);
  tracker.tick(t0 + 25_000);
  assert.equal(tracker.getSnapshot(t0 + 25_000).activeSeconds, 3);

  // MutationObserver / tick sync clears both obscured and mediaPlaying upon modal removal
  tracker.setObscured(false, t0 + 25_000);
  tracker.setMediaPlaying(false, t0 + 25_000);
  tracker.observeViewport(
    {
      scrollY: 0,
      viewportHeight: 900,
      articleTop: 72,
      articleHeight: 6000,
      isObscured: false,
      visibleSections: [
        { id: "home-film-preview", visiblePx: 500, visibleRatio: 0.8 },
      ],
    },
    t0 + 25_000,
    { isScrollEvent: false },
  );

  // Read for 4 more seconds after dismissal -> active_seconds = 3 + 4 = 7
  tracker.tick(t0 + 29_000);
  tracker.emitExitSummary(t0 + 29_000, { endReason: "route_change" });

  const summary = events.find((e) => e.event === "site_read_summary");
  assert.ok(summary);
  assert.equal(summary.props.active_seconds, 7);
  assert.equal(summary.props.last_section, "home-film-preview");
});

test("quick pass (<2s) does not emit site_section_viewed and anchor jump does not credit skipped content", () => {
  const sectionIds = COMMERCIAL_ROUTES["records-to-demand"].sections.map(
    (s) => s.id,
  );
  const { events, emit } = createMockBus({
    route: "records-to-demand",
    page_version: "v1",
    site_view_id: createSiteViewId(),
  });
  const t0 = 2_000_000;

  const tracker = new SitePageTracker({
    sectionIds,
    emit,
    initialNowMs: t0,
  });

  // Quick pass over rtd-hero (<2s) then anchor jump straight to #request-sample-pdf
  tracker.observeViewport(
    {
      scrollY: 0,
      viewportHeight: 900,
      articleTop: 72,
      articleHeight: 6000,
      visibleSections: [{ id: "rtd-hero", visiblePx: 300, visibleRatio: 0.8 }],
    },
    t0,
    { isScrollEvent: false },
  );

  tracker.tick(t0 + 900);
  tracker.notifyAnchorJump(t0 + 1000);
  tracker.observeViewport(
    {
      scrollY: 3400,
      viewportHeight: 900,
      articleTop: 72 - 3400,
      articleHeight: 6000,
      visibleSections: [
        { id: "rtd-sample-request", visiblePx: 620, visibleRatio: 0.8 },
      ],
    },
    t0 + 1150,
    { isScrollEvent: true },
  );

  // Dwell 2.2s on rtd-sample-request
  tracker.tick(t0 + 3400);
  tracker.emitExitSummary(t0 + 3600, { endReason: "pagehide", beacon: true });

  assert.equal(
    events.filter((e) => e.event === "site_scroll_depth").length,
    0,
    "Anchor jump must never credit skipped scroll depth milestones",
  );
  assert.deepEqual(
    events
      .filter((e) => e.event === "site_section_viewed")
      .map((e) => e.props.section_id),
    ["rtd-sample-request"],
  );

  const summary = events.find((e) => e.event === "site_read_summary");
  assert.ok(summary);
  assert.equal(summary.beacon, true);
  assert.equal(summary.props.end_reason, "pagehide");
  assert.equal(summary.props.last_section, "rtd-sample-request");
  assert.equal(summary.props.max_percent, 0);
});

test("hidden tab, blur, and 30s idle pause active_seconds without emitting premature exit summary and resume cleanly", () => {
  const sectionIds = COMMERCIAL_ROUTES.security.sections.map((s) => s.id);
  const { events, emit } = createMockBus({
    route: "security",
    page_version: "v1",
    site_view_id: createSiteViewId(),
  });
  const t0 = 3_000_000;

  const tracker = new SitePageTracker({
    sectionIds,
    emit,
    initialNowMs: t0,
  });

  tracker.observeViewport(
    {
      scrollY: 0,
      viewportHeight: 900,
      articleTop: 72,
      articleHeight: 4000,
      visibleSections: [
        { id: "security-gates", visiblePx: 420, visibleRatio: 0.75 },
      ],
    },
    t0,
    { isScrollEvent: false },
  );

  // Switch tab at 1.2s (cancels <2s dwell, pauses clock, must NOT emit read summary)
  tracker.setVisibility(false, t0 + 1200);
  tracker.tick(t0 + 40_000);
  assert.equal(
    events.filter((e) => e.event === "site_read_summary").length,
    0,
  );
  assert.equal(
    events.filter((e) => e.event === "site_section_viewed").length,
    0,
  );

  // Return to tab, then blur at 1.0s (still <2s continuous dwell)
  tracker.setVisibility(true, t0 + 40_000);
  tracker.setFocus(false, t0 + 41_000);
  tracker.tick(t0 + 60_000);
  assert.equal(
    events.filter((e) => e.event === "site_section_viewed").length,
    0,
  );

  // Refocus and dwell 2.5s -> section qualifies
  tracker.setFocus(true, t0 + 60_000);
  tracker.tick(t0 + 62_500);
  assert.deepEqual(
    events
      .filter((e) => e.event === "site_section_viewed")
      .map((e) => e.props.section_id),
    ["security-gates"],
  );

  // Leave idle for 50s -> clock caps at +30s from last activity (t0 + 60_000)
  tracker.tick(t0 + 110_000);
  // Resume on genuine activity for 3 more seconds
  tracker.recordActivity(t0 + 110_000);
  tracker.emitExitSummary(t0 + 113_000, { endReason: "pagehide", beacon: true });

  // Active time: 1.2s + 1.0s + 30.0s + 3.0s = 35.2s -> 35s
  const summary = events.find((e) => e.event === "site_read_summary");
  assert.ok(summary);
  assert.equal(summary.props.active_seconds, 35);
  assert.equal(summary.props.last_section, "security-gates");
  assert.equal(summary.props.end_reason, "pagehide");
});

test("short scrollable pages reach 100%, non-scrollable viewports emit zero artificial scroll depth, and dynamic height shifts do not falsely credit skipped depth", () => {
  // 1. Short scrollable page (e.g. /conversation on 900px screen, main height 1250px)
  const shortBus = createMockBus({ route: "conversation", page_version: "v1" });
  const t0 = 4_000_000;
  const shortTracker = new SitePageTracker({
    sectionIds: COMMERCIAL_ROUTES.conversation.sections.map((s) => s.id),
    emit: shortBus.emit,
    initialNowMs: t0,
  });

  shortTracker.observeViewport(
    {
      scrollY: 0,
      viewportHeight: 900,
      articleTop: 72,
      articleHeight: 1250,
      visibleSections: [
        { id: "conversation-intro", visiblePx: 260, visibleRatio: 0.9 },
      ],
    },
    t0,
    { isScrollEvent: false },
  );
  assert.equal(
    shortBus.events.filter((e) => e.event === "site_scroll_depth").length,
    0,
  );

  // Organic scroll to bottom
  shortTracker.observeViewport(
    {
      scrollY: 422,
      viewportHeight: 900,
      articleTop: -350,
      articleHeight: 1250,
      visibleSections: [
        { id: "conversation-schedule", visiblePx: 500, visibleRatio: 0.8 },
        { id: "conversation-inquiry-form", visiblePx: 500, visibleRatio: 0.8 },
      ],
    },
    t0 + 1200,
    { isScrollEvent: true },
  );
  assert.deepEqual(
    shortBus.events
      .filter((e) => e.event === "site_scroll_depth")
      .map((e) => e.props.percent),
    [25, 50, 75, 100],
  );

  // 2. Non-scrollable viewport (e.g. desktop bare demo theater 840px in 900px viewport)
  const demoBus = createMockBus({
    route: "demo-catenamonday",
    page_version: "v1",
  });
  const demoTracker = new SitePageTracker({
    sectionIds: COMMERCIAL_ROUTES["demo-catenamonday"].sections.map((s) => s.id),
    emit: demoBus.emit,
    initialNowMs: t0,
  });

  demoTracker.observeViewport(
    {
      scrollY: 0,
      viewportHeight: 900,
      articleTop: 0,
      articleHeight: 840,
      visibleSections: [
        { id: "demo-intro", visiblePx: 92, visibleRatio: 1 },
        { id: "demo-context-cta", visiblePx: 110, visibleRatio: 1 },
      ],
    },
    t0,
    { isScrollEvent: false },
  );
  demoTracker.tick(t0 + 2200);
  demoTracker.emitExitSummary(t0 + 3000, { endReason: "route_change" });

  assert.equal(
    demoBus.events.filter((e) => e.event === "site_scroll_depth").length,
    0,
  );
  assert.deepEqual(
    demoBus.events
      .filter((e) => e.event === "site_section_viewed")
      .map((e) => e.props.section_id),
    ["demo-intro", "demo-context-cta"],
  );
  assert.equal(
    demoBus.events.find((e) => e.event === "site_read_summary")?.props
      .max_percent,
    0,
  );

  // 3. Dynamic layout shift (e.g. switching binder tab shrinks height from 5000px to 2600px)
  const shiftBus = createMockBus({
    route: "records-to-demand",
    page_version: "v1",
  });
  const shiftTracker = new SitePageTracker({
    sectionIds: COMMERCIAL_ROUTES["records-to-demand"].sections.map((s) => s.id),
    emit: shiftBus.emit,
    initialNowMs: t0,
  });

  shiftTracker.observeViewport(
    {
      scrollY: 0,
      viewportHeight: 900,
      articleTop: 72,
      articleHeight: 5000,
      visibleSections: [{ id: "rtd-hero", visiblePx: 300, visibleRatio: 0.9 }],
    },
    t0,
    { isScrollEvent: false },
  );
  // Small organic scroll near top
  shiftTracker.observeViewport(
    {
      scrollY: 300,
      viewportHeight: 900,
      articleTop: -228,
      articleHeight: 5000,
      visibleSections: [{ id: "rtd-binder", visiblePx: 500, visibleRatio: 0.3 }],
    },
    t0 + 800,
    { isScrollEvent: true },
  );
  // Tab switch shrinks main height dynamically without scrolling
  shiftTracker.observeViewport(
    {
      scrollY: 300,
      viewportHeight: 900,
      articleTop: -228,
      articleHeight: 2600,
      visibleSections: [{ id: "rtd-binder", visiblePx: 500, visibleRatio: 0.6 }],
    },
    t0 + 1400,
    { isScrollEvent: false },
  );
  assert.equal(
    shiftBus.events
      .filter((e) => e.event === "site_scroll_depth")
      .some((e) => Number(e.props.percent) >= 50),
    false,
    "Dynamic layout shrink without scrolling must not credit 50/75/100 depth",
  );
});

test("demo video playback time stays strictly separate from site_read_summary active_seconds", () => {
  const { events, emit } = createMockBus({
    route: "demo-shell-make-time",
    page_version: "v1",
    site_view_id: createSiteViewId(),
  });
  const t0 = 5_000_000;

  const tracker = new SitePageTracker({
    sectionIds: COMMERCIAL_ROUTES["demo-shell-make-time"].sections.map(
      (s) => s.id,
    ),
    emit,
    initialNowMs: t0,
  });

  tracker.observeViewport(
    {
      scrollY: 0,
      viewportHeight: 900,
      articleTop: 0,
      articleHeight: 820,
      visibleSections: [
        { id: "demo-intro", visiblePx: 96, visibleRatio: 1 },
        { id: "demo-context-cta", visiblePx: 115, visibleRatio: 1 },
      ],
    },
    t0,
    { isScrollEvent: false },
  );

  // Visitor reads framing for 4 seconds, then plays 90-second video for 60 seconds
  tracker.tick(t0 + 4000);
  tracker.setMediaPlaying(true, t0 + 4000);
  tracker.tick(t0 + 64_000);

  // Video pauses; visitor reads CTA for 3 seconds then clicks walkthrough link
  tracker.setMediaPlaying(false, t0 + 64_000);
  tracker.emitExitSummary(t0 + 67_000, { endReason: "route_change" });

  const summary = events.find((e) => e.event === "site_read_summary");
  assert.ok(summary);
  assert.equal(
    summary.props.active_seconds,
    7,
    "60s of separate video playback must not be mixed into page active_seconds",
  );
  assert.equal(summary.props.end_reason, "route_change");
});

test("measureCommercialViewport excludes hidden panels, sticky header overlap, and background content behind open modals", () => {
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  const prevHTMLElement = globalThis.HTMLElement;

  class MockHTMLElement {
    constructor(opts = {}) {
      this.hidden = Boolean(opts.hidden);
      this.attrs = opts.attrs ?? {};
      this.rect = opts.rect ?? { top: 0, bottom: 0, width: 0, height: 0 };
      this.style = opts.style ?? {
        display: "block",
        visibility: "visible",
        opacity: "1",
      };
      this.inHiddenAncestor = Boolean(opts.inHiddenAncestor);
      this.inStickyNav = Boolean(opts.inStickyNav);
    }
    getAttribute(name) {
      return this.attrs[name] ?? null;
    }
    closest(selector) {
      if (selector.includes("[hidden]") && this.inHiddenAncestor) return this;
      if (selector.includes("#site-header") && this.inStickyNav) return this;
      return null;
    }
    getBoundingClientRect() {
      return this.rect;
    }
  }

  let modalOpen = false;
  const headerEl = new MockHTMLElement({
    rect: { top: 0, bottom: 72, width: 1440, height: 72 },
  });
  const mainEl = new MockHTMLElement({
    rect: { top: 72, bottom: 3072, width: 1440, height: 3000 },
  });
  const modalEl = new MockHTMLElement({
    attrs: { "aria-modal": "true" },
    rect: { top: 0, bottom: 900, width: 1440, height: 900 },
  });

  const sections = {
    "visible-sec": new MockHTMLElement({
      rect: { top: 100, bottom: 500, width: 1200, height: 400 },
    }),
    "hidden-attr-sec": new MockHTMLElement({
      hidden: true,
      rect: { top: 100, bottom: 500, width: 1200, height: 400 },
    }),
    "display-none-sec": new MockHTMLElement({
      style: { display: "none", visibility: "visible", opacity: "1" },
      rect: { top: 100, bottom: 500, width: 1200, height: 400 },
    }),
    "behind-sticky-header": new MockHTMLElement({
      rect: { top: 0, bottom: 64, width: 1200, height: 64 },
    }),
    "in-sticky-nav": new MockHTMLElement({
      inStickyNav: true,
      rect: { top: 100, bottom: 500, width: 1200, height: 400 },
    }),
  };

  globalThis.HTMLElement = MockHTMLElement;
  globalThis.window = {
    innerHeight: 900,
    scrollY: 0,
    getComputedStyle: (el) => el.style,
  };
  globalThis.document = {
    getElementById: (id) => {
      if (id === "site-header") return headerEl;
      if (id === "main-content") return mainEl;
      return null;
    },
    querySelector: (selector) => {
      const m = selector.match(/^\[data-site-section="([^"]+)"\]$/);
      if (m) return sections[m[1]] ?? null;
      return null;
    },
    querySelectorAll: (selector) => {
      if (selector === '[aria-modal="true"]') {
        return modalOpen ? [modalEl] : [];
      }
      return [];
    },
  };

  try {
    const measured = measureCommercialViewport(Object.keys(sections));
    assert.equal(measured.isObscured, false);
    assert.deepEqual(
      measured.visibleSections.map((s) => s.id),
      ["visible-sec"],
    );

    modalOpen = true;
    const whileModalOpen = measureCommercialViewport(Object.keys(sections));
    assert.equal(whileModalOpen.isObscured, true);
    assert.deepEqual(whileModalOpen.visibleSections, []);
  } finally {
    globalThis.window = prevWindow;
    globalThis.document = prevDocument;
    globalThis.HTMLElement = prevHTMLElement;
  }
});

test("Correction 4 & keyboard focus: handleSamePageAnchorClick preserves Next.js history state and transfers focus to skip-link and section targets", () => {
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  const pushed = [];
  const scrolled = [];
  const dispatched = [];

  function createMockTarget({ hasTabIndex = false, top = 1400 } = {}) {
    const attrs = new Map();
    if (hasTabIndex) attrs.set("tabindex", "-1");
    const focusCalls = [];
    const blurListeners = [];
    return {
      attrs,
      focusCalls,
      closest: () => null,
      getBoundingClientRect: () => ({ top, bottom: top + 600, height: 600 }),
      hasAttribute: (name) => attrs.has(name),
      setAttribute: (name, val) => attrs.set(name, String(val)),
      removeAttribute: (name) => attrs.delete(name),
      matches: () => false,
      addEventListener: (type, fn) => {
        if (type === "blur") blurListeners.push(fn);
      },
      focus: (opts) => focusCalls.push(opts),
      triggerBlur: () => {
        for (const fn of blurListeners.splice(0)) fn();
      },
    };
  }

  const mainEl = createMockTarget({ hasTabIndex: true, top: 72 });
  const sectionEl = createMockTarget({ hasTabIndex: false, top: 1400 });

  const makeAnchor = (hash) => {
    const anchor = {
      href: `https://www.catenaos.com/records-to-demand${hash}`,
      target: "",
      getAttribute: (name) => (name === "href" ? hash : null),
      hasAttribute: () => false,
      closest: (sel) => (sel === "a[href]" ? anchor : null),
    };
    return anchor;
  };

  globalThis.window = {
    location: {
      origin: "https://www.catenaos.com",
      href: "https://www.catenaos.com/records-to-demand",
      pathname: "/records-to-demand",
      search: "",
      hash: "",
    },
    scrollY: 0,
    history: {
      pushState: (state, title, url) => {
        pushed.push({ state, title, url });
        const hashIdx = url.indexOf("#");
        globalThis.window.location.hash = hashIdx >= 0 ? url.slice(hashIdx) : "";
      },
    },
    scrollTo: (opts) => scrolled.push(opts),
    dispatchEvent: (evt) => dispatched.push(evt.type),
    matchMedia: () => ({ matches: false }),
  };
  globalThis.document = {
    getElementById: (id) => {
      if (id === "main-content") return mainEl;
      if (id === "request-sample-pdf") return sectionEl;
      return null;
    },
  };

  try {
    // 1. Skip link -> main#main-content (existing tabIndex=-1 preserved, focused with preventScroll)
    let skipPrevented = false;
    const skipHandled = handleSamePageAnchorClick({
      defaultPrevented: false,
      button: 0,
      metaKey: false,
      ctrlKey: false,
      shiftKey: false,
      altKey: false,
      target: makeAnchor("#main-content"),
      preventDefault: () => {
        skipPrevented = true;
      },
    });
    assert.equal(skipHandled, true);
    assert.equal(skipPrevented, true);
    assert.deepEqual(mainEl.focusCalls, [{ preventScroll: true }]);
    assert.equal(mainEl.attrs.get("tabindex"), "-1");
    mainEl.triggerBlur();
    assert.equal(
      mainEl.attrs.get("tabindex"),
      "-1",
      "Existing tabindex=-1 on main#main-content must not be removed on blur",
    );

    // 2. Same-page section anchor -> #request-sample-pdf (temporarily focusable, cleaned on blur)
    let sectionPrevented = false;
    const sectionHandled = handleSamePageAnchorClick({
      defaultPrevented: false,
      button: 0,
      metaKey: false,
      ctrlKey: false,
      shiftKey: false,
      altKey: false,
      target: makeAnchor("#request-sample-pdf"),
      preventDefault: () => {
        sectionPrevented = true;
      },
    });
    assert.equal(sectionHandled, true);
    assert.equal(sectionPrevented, true);
    assert.deepEqual(sectionEl.focusCalls, [{ preventScroll: true }]);
    assert.equal(sectionEl.attrs.get("tabindex"), "-1");
    sectionEl.triggerBlur();
    assert.equal(
      sectionEl.attrs.has("tabindex"),
      false,
      "Temporary tabindex on non-focusable section target must be removed on blur",
    );

    assert.deepEqual(pushed, [
      { state: null, title: "", url: "/records-to-demand#main-content" },
      { state: null, title: "", url: "/records-to-demand#request-sample-pdf" },
    ]);
    assert.deepEqual(dispatched, ["hashchange", "hashchange"]);
    assert.equal(scrolled.length, 2);
  } finally {
    globalThis.window = prevWindow;
    globalThis.document = prevDocument;
  }
});

test("Correction 5: demo route attaches recipient_tag on the very first page_viewed and demo actions for clean QA browser filtering with zero live ingest", () => {
  const store = new Map();
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  const prevSessionStorage = globalThis.sessionStorage;

  const mockWindow = {
    location: {
      hostname: "catena-landing-qs0kkiusn-prime-elixir.vercel.app",
      pathname: "/demo/catenamonday",
      search: "?r=qa_test_browser",
    },
    __catenaTelemetry: [],
  };
  const mockDocument = { body: { dataset: {} } };

  globalThis.window = mockWindow;
  globalThis.document = mockDocument;
  globalThis.sessionStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
  };

  try {
    assert.equal(isProductionTelemetryHost(), false);
    assert.equal(sanitizeRecipientTag("qa_test_browser"), "qa_test_browser");
    assert.equal(readUrlRecipientTag(), "qa_test_browser");

    const demoViewId = createSiteViewId();
    const recipientTag = readUrlRecipientTag();
    setSiteContext({
      site_view_id: demoViewId,
      page_version: "v1",
      ...(recipientTag ? { recipient_tag: recipientTag } : {}),
    });
    initSitePostHog(
      "demo-catenamonday",
      recipientTag ? { recipient_tag: recipientTag } : {},
      { preserveSiteContext: true, recipientTag },
    );
    trackSiteEvent("walkthrough_cta_clicked", { cta: "demo_walkthrough" });
    clearSiteContext(demoViewId);

    const buf = mockWindow.__catenaTelemetry;
    const pageViews = buf.filter((e) => e.event === "page_viewed");
    assert.equal(pageViews.length, 1);
    assert.equal(pageViews[0].route, "demo-catenamonday");
    assert.equal(pageViews[0].r, "qa_test_browser");
    assert.equal(
      pageViews[0].recipient_tag,
      "qa_test_browser",
      "First demo page_viewed must carry recipient_tag alongside r so QA filters exclude view #1",
    );
    assert.equal(pageViews[0].site_view_id, demoViewId);

    const ctaEvent = buf.find((e) => e.event === "walkthrough_cta_clicked");
    assert.ok(ctaEvent);
    assert.equal(ctaEvent.recipient_tag, "qa_test_browser");
    assert.equal(ctaEvent.cta, "demo_walkthrough");
  } finally {
    clearSiteContext();
    globalThis.window = prevWindow;
    globalThis.document = prevDocument;
    globalThis.sessionStorage = prevSessionStorage;
  }
});

test("end-to-end commercial journeys (RTD->Conversation, RTD early exit, bfcache restore, Commercial->Guide->Commercial) and PostHog-only privacy guards", () => {
  const store = new Map();
  const fbqCalls = [];
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  const prevSessionStorage = globalThis.sessionStorage;

  const mockWindow = {
    location: {
      hostname:
        "catena-landing-git-feat-commercial-site-telemetry-v1-prime-elixir.vercel.app",
      pathname: "/records-to-demand",
      search: "?utm_source=linkedin&utm_medium=social",
    },
    __catenaTelemetry: [],
    fbq: (...args) => fbqCalls.push(args),
  };
  const mockDocument = { body: { dataset: {} } };

  globalThis.window = mockWindow;
  globalThis.document = mockDocument;
  globalThis.sessionStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
  };

  try {
    // Production host & Meta Pixel guards
    assert.equal(isProductionTelemetryHost(), false);
    assert.equal(isPostHogOnlyEvent("site_section_viewed"), true);
    assert.equal(isPostHogOnlyEvent("site_scroll_depth"), true);
    assert.equal(isPostHogOnlyEvent("site_read_summary"), true);
    assert.equal(isPostHogOnlyEvent("guide_section_viewed"), true);
    assert.equal(isPostHogOnlyEvent("guide_read_summary"), true);
    assert.equal(isPostHogOnlyEvent("walkthrough_cta_clicked"), false);

    // ------------------------------------------------------------------
    // JOURNEY 1: /records-to-demand binder -> tab click -> #request-sample-pdf
    //            -> navigate to /conversation (route_change)
    // ------------------------------------------------------------------
    const rtdView1 = createSiteViewId();
    setSiteContext({ site_view_id: rtdView1, page_version: "v1" });
    initSitePostHog("records-to-demand", {}, { preserveSiteContext: true });

    const rtdTracker1 = new SitePageTracker({
      sectionIds: COMMERCIAL_ROUTES["records-to-demand"].sections.map(
        (s) => s.id,
      ),
      emit: (name, props, opts) => trackSiteEvent(name, props, opts),
      initialNowMs: 10_000,
    });

    rtdTracker1.observeViewport(
      {
        scrollY: 0,
        viewportHeight: 900,
        articleTop: 72,
        articleHeight: 4800,
        visibleSections: [
          { id: "rtd-hero", visiblePx: 260, visibleRatio: 0.9 },
          { id: "rtd-binder", visiblePx: 500, visibleRatio: 0.35 },
        ],
      },
      10_000,
      { isScrollEvent: false },
    );
    rtdTracker1.tick(12_200);

    // Click Specials tab inside binder (separate from section visibility)
    trackSiteEvent("binder_tab_selected", {
      tab: "specials",
      source: "records_to_demand",
    });

    // Organic scroll down to #request-sample-pdf in realistic viewport increments
    for (const [y, ts] of [
      [550, 13_000],
      [1100, 13_500],
      [1600, 14_000],
    ]) {
      rtdTracker1.observeViewport(
        {
          scrollY: y,
          viewportHeight: 900,
          articleTop: 72 - y,
          articleHeight: 4800,
          visibleSections:
            y >= 1600
              ? [{ id: "rtd-sample-request", visiblePx: 580, visibleRatio: 0.75 }]
              : [{ id: "rtd-binder", visiblePx: 520, visibleRatio: 0.35 }],
        },
        ts,
        { isScrollEvent: true },
      );
    }
    rtdTracker1.tick(16_300);

    // Click walkthrough CTA and navigate to /conversation (without submitting sample form)
    trackSiteEvent("walkthrough_cta_clicked", { cta: "brief_walkthrough" });
    rtdTracker1.emitExitSummary(16_800, { endReason: "route_change" });
    clearSiteContext(rtdView1);
    assert.equal(getActiveSiteContext(), null);

    // Mount /conversation with fresh site_view_id
    mockWindow.location.pathname = "/conversation";
    mockWindow.location.search = "?intent=walkthrough";
    const convView1 = createSiteViewId();
    assert.notEqual(convView1, rtdView1);
    setSiteContext({ site_view_id: convView1, page_version: "v1" });
    initSitePostHog("conversation", {}, { preserveSiteContext: true });
    clearSiteContext(convView1);

    // ------------------------------------------------------------------
    // JOURNEY 2: /records-to-demand binder -> pagehide exit BEFORE #request-sample-pdf
    //            + bfcache pageshow restore creates fresh site_view_id
    // ------------------------------------------------------------------
    mockWindow.location.pathname = "/records-to-demand";
    mockWindow.location.search = "";
    const rtdView2 = createSiteViewId();
    setSiteContext({ site_view_id: rtdView2, page_version: "v1" });
    initSitePostHog("records-to-demand", {}, { preserveSiteContext: true });

    const rtdTracker2 = new SitePageTracker({
      sectionIds: COMMERCIAL_ROUTES["records-to-demand"].sections.map(
        (s) => s.id,
      ),
      emit: (name, props, opts) => trackSiteEvent(name, props, opts),
      initialNowMs: 20_000,
    });
    rtdTracker2.observeViewport(
      {
        scrollY: 0,
        viewportHeight: 900,
        articleTop: 72,
        articleHeight: 4800,
        visibleSections: [
          { id: "rtd-binder", visiblePx: 520, visibleRatio: 0.4 },
        ],
      },
      20_000,
      { isScrollEvent: false },
    );
    rtdTracker2.tick(22_500);

    assert.equal(
      rtdTracker2.emitExitSummary(23_000, {
        beacon: true,
        endReason: "pagehide",
      }),
      true,
    );
    // Duplicate pagehide/unmount signal must be ignored
    assert.equal(
      rtdTracker2.emitExitSummary(23_100, { endReason: "route_change" }),
      false,
    );

    // Simulate bfcache restore (pageshow persisted) -> fresh site_view_id
    const rtdView2Restored = createSiteViewId();
    assert.notEqual(rtdView2Restored, rtdView2);
    setSiteContext({ site_view_id: rtdView2Restored, page_version: "v1" });
    initSitePostHog("records-to-demand", {}, { preserveSiteContext: true });
    clearSiteContext(rtdView2Restored);

    // ------------------------------------------------------------------
    // JOURNEY 3: Commercial -> Guide -> Commercial (ZERO cross-leakage)
    // ------------------------------------------------------------------
    mockWindow.location.pathname = GUIDE_1_META.href;
    const guideViewId = createGuideViewId();
    setGuideContext({
      guide_surface: "article",
      guide_id: GUIDE_1_META.slug,
      guide_version: GUIDE_1_META.version,
      guide_view_id: guideViewId,
    });
    assert.equal(getActiveSiteContext(), null);
    initSitePostHog(
      GUIDE_1_META.routeTag,
      { guide_source: "internal" },
      { preserveGuideContext: true },
    );
    trackSiteEvent("guide_section_viewed", {
      section_id: "why-demand-preparation-stalls",
    });
    clearGuideContext(guideViewId);
    assert.equal(getActiveGuideContext(), null);

    // Return to /founding-firms (legacy route="founding-cohort")
    mockWindow.location.pathname = "/founding-firms";
    const foundingViewId = createSiteViewId();
    setSiteContext({ site_view_id: foundingViewId, page_version: "v1" });
    initSitePostHog("founding-cohort", {}, { preserveSiteContext: true });
    trackSiteEvent("loi_cta_clicked", { cta: "founding_loi" });
    clearSiteContext(foundingViewId);

    const buf = mockWindow.__catenaTelemetry;

    // Assertions for Journey 1
    const j1Events = buf.filter((e) => e.site_view_id === rtdView1);
    assert.equal(
      j1Events.filter((e) => e.event === "page_viewed").length,
      1,
    );
    assert.deepEqual(
      j1Events
        .filter((e) => e.event === "site_section_viewed")
        .map((e) => e.section_id),
      ["rtd-hero", "rtd-binder", "rtd-sample-request"],
    );
    const j1Tab = j1Events.find((e) => e.event === "binder_tab_selected");
    assert.ok(j1Tab);
    assert.equal(j1Tab.page_version, "v1");
    assert.equal(j1Tab.site_view_id, rtdView1);
    assert.equal(
      j1Events.filter((e) => e.event === "sample_deliverable_requested").length,
      0,
    );
    const j1Summary = j1Events.find((e) => e.event === "site_read_summary");
    assert.ok(j1Summary);
    assert.equal(j1Summary.end_reason, "route_change");
    assert.equal(j1Summary.last_section, "rtd-sample-request");
    assert.ok(Number(j1Summary.max_percent) >= 25);

    // Assertions for Journey 2
    const j2Events = buf.filter((e) => e.site_view_id === rtdView2);
    assert.deepEqual(
      j2Events
        .filter((e) => e.event === "site_section_viewed")
        .map((e) => e.section_id),
      ["rtd-binder"],
    );
    const j2Summaries = j2Events.filter((e) => e.event === "site_read_summary");
    assert.equal(j2Summaries.length, 1);
    assert.equal(j2Summaries[0].end_reason, "pagehide");
    assert.equal(j2Summaries[0].last_section, "rtd-binder");

    // Assertions for Guide separation (zero site_view_id or page_version on Guide events)
    const guideEvents = buf.filter((e) => e.route === GUIDE_1_META.routeTag);
    assert.equal(guideEvents.length, 2);
    for (const evt of guideEvents) {
      assert.equal("site_view_id" in evt, false);
      assert.equal("page_version" in evt, false);
      assert.equal(evt.guide_view_id, guideViewId);
    }

    // Assertions for Founding route continuity & zero guide_* leak
    const foundingEvents = buf.filter((e) => e.route === "founding-cohort");
    assert.equal(foundingEvents.length, 2);
    for (const evt of foundingEvents) {
      assert.equal(evt.site_view_id, foundingViewId);
      assert.equal(evt.page_version, "v1");
      for (const key of Object.keys(evt)) {
        assert.equal(key.startsWith("guide_"), false);
      }
    }

    // Zero Meta Pixel calls ever fired
    assert.equal(fbqCalls.length, 0);

    // Zero raw URLs or query strings leaked into any event properties
    for (const evt of buf) {
      const serialized = JSON.stringify(evt);
      assert.equal(serialized.includes("?utm_source="), false);
      assert.equal(serialized.includes("?intent="), false);
    }
  } finally {
    clearGuideContext();
    clearSiteContext();
    globalThis.window = prevWindow;
    globalThis.document = prevDocument;
    globalThis.sessionStorage = prevSessionStorage;
  }
});

test("Route-change automatic scroll-to-top emits zero scroll depth and zero transient section dwell; intentional keyboard/wheel/touch/scrollbar scroll credits depth immediately without a time cutoff", () => {
  // Verify Next.js 16 instant route-reset opt-in and component scroll-intent wiring
  const layoutSrc = readRepoFile("src/app/layout.tsx");
  assert.ok(
    layoutSrc.includes('data-scroll-behavior="smooth"'),
    "RootLayout <html> must set data-scroll-behavior='smooth' for Next.js 16 instant route-change scroll reset",
  );
  const routeTelemetrySrc = readRepoFile("src/components/RouteTelemetry.tsx");
  assert.ok(routeTelemetrySrc.includes("requireScrollIntent: true"));
  assert.ok(routeTelemetrySrc.includes("isUserScrollKeyEvent"));
  assert.ok(routeTelemetrySrc.includes("isScrollbarPointerEvent"));

  const sectionIds = COMMERCIAL_ROUTES["records-to-demand"].sections.map(
    (s) => s.id,
  );

  // 1. Reproduce Priya's footer transition: page mounts near bottom (scrollY=3900)
  //    and automatically glides to top (scrollY=0) over 970ms with NO user scroll input.
  const { events: autoEvents, emit: emitAuto } = createMockBus({
    route: "records-to-demand",
    page_version: "v1",
    site_view_id: createSiteViewId(),
  });
  const t0 = 5_000_000;
  const autoTracker = new SitePageTracker({
    sectionIds,
    emit: emitAuto,
    requireScrollIntent: true,
    initialNowMs: t0,
  });

  // Mount near bottom while prior page's footer scrollY is still active
  autoTracker.observeViewport(
    {
      scrollY: 3900,
      viewportHeight: 900,
      articleTop: 72 - 3900,
      articleHeight: 4800,
      visibleSections: [
        { id: "rtd-operating-scope", visiblePx: 650, visibleRatio: 0.8 },
      ],
    },
    t0,
    { isScrollEvent: false },
  );

  // Automatic bottom-to-top frames over 970ms (small per-frame deltas < 900px)
  const resetFrames = [
    [3300, 150, "rtd-operating-scope"],
    [2700, 303, "rtd-supporting-examples"],
    [2000, 480, "rtd-sample-request"],
    [1300, 650, "rtd-binder"],
    [600, 810, "rtd-binder"],
    [0, 970, "rtd-hero"],
  ];
  for (const [y, offsetMs, secId] of resetFrames) {
    autoTracker.observeViewport(
      {
        scrollY: y,
        viewportHeight: 900,
        articleTop: 72 - y,
        articleHeight: 4800,
        visibleSections: [{ id: secId, visiblePx: 520, visibleRatio: 0.7 }],
      },
      t0 + offsetMs,
      { isScrollEvent: true },
    );
  }

  // Stay settled at top for 5s without scrolling
  autoTracker.tick(t0 + 2500);
  autoTracker.tick(t0 + 3500);
  autoTracker.emitExitSummary(t0 + 5000, { endReason: "route_change" });

  assert.deepEqual(
    autoEvents.filter((e) => e.event === "site_scroll_depth"),
    [],
    "Automatic bottom-to-top route transition must emit zero site_scroll_depth milestones",
  );
  assert.deepEqual(
    autoEvents
      .filter((e) => e.event === "site_section_viewed")
      .map((e) => e.props.section_id),
    ["rtd-hero"],
    "Only the settled top section (not transient bottom sections) may qualify section dwell",
  );
  const autoSummary = autoEvents.find((e) => e.event === "site_read_summary");
  assert.ok(autoSummary);
  assert.equal(autoSummary.props.max_percent, 0);
  assert.equal(autoSummary.props.last_section, "rtd-hero");
  assert.equal(autoSummary.props.end_reason, "route_change");

  // 2. Slow (>2s) automatic scroll restoration must STILL emit zero depth and zero
  //    false section dwell for passing sections (proving fix is NOT a time cutoff)
  const { events: slowEvents, emit: emitSlow } = createMockBus({
    route: "records-to-demand",
    page_version: "v1",
    site_view_id: createSiteViewId(),
  });
  const slowTracker = new SitePageTracker({
    sectionIds,
    emit: emitSlow,
    requireScrollIntent: true,
    initialNowMs: t0,
  });
  slowTracker.observeViewport(
    {
      scrollY: 3900,
      viewportHeight: 900,
      articleTop: 72 - 3900,
      articleHeight: 4800,
      visibleSections: [
        { id: "rtd-operating-scope", visiblePx: 650, visibleRatio: 0.8 },
      ],
    },
    t0,
    { isScrollEvent: false },
  );
  for (let step = 1; step <= 10; step += 1) {
    const y = Math.max(0, 3900 - step * 390);
    slowTracker.observeViewport(
      {
        scrollY: y,
        viewportHeight: 900,
        articleTop: 72 - y,
        articleHeight: 4800,
        visibleSections: [
          {
            id: y > 1000 ? "rtd-operating-scope" : "rtd-hero",
            visiblePx: 500,
            visibleRatio: 0.6,
          },
        ],
      },
      t0 + step * 300, // 3 full seconds of automatic gliding
      { isScrollEvent: true },
    );
  }
  assert.equal(
    slowEvents.filter((e) => e.event === "site_scroll_depth").length,
    0,
  );
  assert.equal(
    slowEvents.filter((e) => e.event === "site_section_viewed").length,
    0,
    "Moving automatic scroll frames must not accumulate 2s dwell on passing sections",
  );

  // Once settled at y=0, user intentionally scrolls (e.g. PageDown / wheel / touch) -> 25/50/75/100 credit cleanly
  slowTracker.recordScrollIntent(t0 + 3200);
  for (let y = 500; y <= 4000; y += 500) {
    slowTracker.observeViewport(
      {
        scrollY: y,
        viewportHeight: 900,
        articleTop: 72 - y,
        articleHeight: 4800,
        visibleSections: [{ id: "rtd-binder", visiblePx: 520, visibleRatio: 0.6 }],
      },
      t0 + 3200 + y,
      { isScrollEvent: true },
    );
  }
  assert.deepEqual(
    slowEvents
      .filter((e) => e.event === "site_scroll_depth")
      .map((e) => e.props.percent),
    [25, 50, 75, 100],
  );

  // 3. Fast human reader starting deliberate PageDown at 200ms after load is credited
  //    immediately (zero time cutoff)
  const { events: fastHumanEvents, emit: emitFast } = createMockBus({
    route: "records-to-demand",
    page_version: "v1",
    site_view_id: createSiteViewId(),
  });
  const fastTracker = new SitePageTracker({
    sectionIds,
    emit: emitFast,
    requireScrollIntent: true,
    initialNowMs: t0,
  });
  fastTracker.observeViewport(
    {
      scrollY: 0,
      viewportHeight: 900,
      articleTop: 72,
      articleHeight: 4800,
      visibleSections: [{ id: "rtd-hero", visiblePx: 400, visibleRatio: 0.9 }],
    },
    t0,
    { isScrollEvent: false },
  );
  fastTracker.recordScrollIntent(t0 + 200);
  for (const [y, ms] of [
    [600, 260],
    [1200, 420],
    [1800, 580],
    [2400, 740],
    [3100, 900],
    [3900, 1060],
  ]) {
    fastTracker.observeViewport(
      {
        scrollY: y,
        viewportHeight: 900,
        articleTop: 72 - y,
        articleHeight: 4800,
        visibleSections: [
          { id: "rtd-operating-scope", visiblePx: 550, visibleRatio: 0.7 },
        ],
      },
      t0 + ms,
      { isScrollEvent: true },
    );
  }
  assert.deepEqual(
    fastHumanEvents
      .filter((e) => e.event === "site_scroll_depth")
      .map((e) => e.props.percent),
    [25, 50, 75, 100],
    "Intentional fast human scrolling under 2s must still credit depth without a time cutoff",
  );
});

test("Scroll-intent input detectors distinguish genuine keyboard/scrollbar scrolling from skip-link Enter, form typing, and normal clicks", () => {
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;

  const makeTarget = (matchedSelectors = []) => ({
    closest: (sel) => {
      for (const s of matchedSelectors) {
        if (sel.includes(s)) return {};
      }
      return null;
    },
  });

  const docEl = { clientWidth: 1425 };
  globalThis.window = { innerWidth: 1440 };
  globalThis.document = { documentElement: docEl };

  try {
    const bodyTarget = makeTarget([]);
    const inputTarget = makeTarget(["input"]);
    const buttonTarget = makeTarget(["button"]);
    const linkTarget = makeTarget(["a[href]"]);
    const linkButtonTarget = makeTarget(["a[href]", '[role="button"]']);
    const tabTarget = makeTarget(['[role="tab"]']);
    const checkboxTarget = makeTarget(['[role="checkbox"]']);

    // Genuine scroll keys on document body
    for (const key of [
      "PageDown",
      "PageUp",
      "ArrowDown",
      "ArrowUp",
      "Home",
      "End",
      " ",
    ]) {
      assert.equal(
        isUserScrollKeyEvent({
          key,
          code: key === " " ? "Space" : key,
          defaultPrevented: false,
          ctrlKey: false,
          metaKey: false,
          altKey: false,
          target: bodyTarget,
        }),
        true,
        `Key ${JSON.stringify(key)} on body must count as user scroll intent`,
      );
    }

    // Ordinary native <a href> scrolls the viewport on Space (Enter activates links, not Space)
    assert.equal(
      isUserScrollKeyEvent({
        key: " ",
        code: "Space",
        defaultPrevented: false,
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        target: linkTarget,
      }),
      true,
      "Space on a focused ordinary <a href> scrolls the page and must count as scroll intent",
    );
    // Prevented Space or an anchor with role="button" must NOT count
    assert.equal(
      isUserScrollKeyEvent({
        key: " ",
        code: "Space",
        defaultPrevented: true,
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        target: linkTarget,
      }),
      false,
    );
    assert.equal(
      isUserScrollKeyEvent({
        key: " ",
        code: "Space",
        defaultPrevented: false,
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        target: linkButtonTarget,
      }),
      false,
    );

    // Non-scroll keys (skip-link Tab / Enter, Escape, letters) must NOT count
    for (const key of ["Tab", "Enter", "Escape", "a"]) {
      assert.equal(
        isUserScrollKeyEvent({
          key,
          code: key,
          defaultPrevented: false,
          ctrlKey: false,
          metaKey: false,
          altKey: false,
          target: linkTarget,
        }),
        false,
      );
    }

    // Space/Arrows inside inputs, Space on buttons/widgets, Arrows on tabs must NOT count
    assert.equal(
      isUserScrollKeyEvent({
        key: " ",
        code: "Space",
        defaultPrevented: false,
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        target: inputTarget,
      }),
      false,
    );
    assert.equal(
      isUserScrollKeyEvent({
        key: " ",
        code: "Space",
        defaultPrevented: false,
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        target: buttonTarget,
      }),
      false,
    );
    assert.equal(
      isUserScrollKeyEvent({
        key: " ",
        code: "Space",
        defaultPrevented: false,
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        target: checkboxTarget,
      }),
      false,
    );
    assert.equal(
      isUserScrollKeyEvent({
        key: "ArrowDown",
        code: "ArrowDown",
        defaultPrevented: false,
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        target: tabTarget,
      }),
      false,
    );
    // Modified shortcuts must NOT count
    assert.equal(
      isUserScrollKeyEvent({
        key: "ArrowDown",
        code: "ArrowDown",
        defaultPrevented: false,
        ctrlKey: false,
        metaKey: true,
        altKey: false,
        target: bodyTarget,
      }),
      false,
    );

    // Replay Priya's Conversation measurement (1920x911, mainTop=73, height=2182.859375,
    // 12 steps to y=716) with native link focused: Space and PageDown must agree,
    // and pressing Space alone with zero viewport movement must add zero depth.
    const convSections = COMMERCIAL_ROUTES.conversation.sections.map((s) => s.id);
    const replayForKey = (key, moveViewport) => {
      const { events, emit } = createMockBus({
        route: "conversation",
        page_version: "v1",
        site_view_id: createSiteViewId(),
      });
      const t0 = 7_000_000;
      const tracker = new SitePageTracker({
        sectionIds: convSections,
        emit,
        requireScrollIntent: true,
        initialNowMs: t0,
      });
      tracker.observeViewport(
        {
          scrollY: 0,
          viewportHeight: 911,
          articleTop: 73,
          articleHeight: 2182.859375,
          visibleSections: [
            { id: "conversation-intro", visiblePx: 300, visibleRatio: 0.9 },
          ],
        },
        t0,
        { isScrollEvent: false },
      );

      const keyEvent = {
        key,
        code: key === " " ? "Space" : key,
        defaultPrevented: false,
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        target: linkTarget,
      };
      if (isUserScrollKeyEvent(keyEvent)) {
        tracker.recordScrollIntent(t0 + 400);
      } else {
        tracker.recordActivity(t0 + 400);
      }

      if (moveViewport) {
        for (let step = 1; step <= 12; step += 1) {
          const y = (716 * step) / 12;
          tracker.observeViewport(
            {
              scrollY: y,
              viewportHeight: 911,
              articleTop: 73 - y,
              articleHeight: 2182.859375,
              visibleSections: [
                {
                  id: "conversation-schedule",
                  visiblePx: 500,
                  visibleRatio: 0.7,
                },
              ],
            },
            t0 + 400 + step * 30,
            { isScrollEvent: true },
          );
        }
      } else {
        // Key press alone without any viewport movement
        tracker.tick(t0 + 2500);
      }

      tracker.emitExitSummary(t0 + 3000, { endReason: "route_change" });
      return {
        depths: events
          .filter((e) => e.event === "site_scroll_depth")
          .map((e) => e.props.percent),
        summary: events.find((e) => e.event === "site_read_summary"),
      };
    };

    const spaceMoved = replayForKey(" ", true);
    const pageDownMoved = replayForKey("PageDown", true);
    const spaceNoMove = replayForKey(" ", false);

    assert.deepEqual(spaceMoved.depths, [25, 50, 75]);
    assert.deepEqual(pageDownMoved.depths, [25, 50, 75]);
    assert.equal(spaceMoved.summary?.props.max_percent, 75);
    assert.equal(pageDownMoved.summary?.props.max_percent, 75);
    assert.deepEqual(spaceNoMove.depths, []);
    assert.equal(
      spaceNoMove.summary?.props.max_percent,
      0,
      "Pressing Space alone without viewport movement must add 0% depth",
    );

    // Scrollbar pointer detection
    assert.equal(
      isScrollbarPointerEvent({ button: 0, clientX: 1432, target: docEl }),
      true,
      "Click on vertical scrollbar gutter must count as scroll intent",
    );
    assert.equal(
      isScrollbarPointerEvent({ button: 1, clientX: 500, target: bodyTarget }),
      true,
      "Middle-click autoscroll must count as scroll intent",
    );
    assert.equal(
      isScrollbarPointerEvent({ button: 0, clientX: 500, target: bodyTarget }),
      false,
      "Normal click inside page content must not count as scroll intent",
    );
    assert.equal(
      isScrollbarPointerEvent({ button: 0, clientX: 500, target: docEl }),
      false,
      "Click on center of documentElement must not count as scrollbar drag",
    );

    // Same-page anchor helper
    const samePageAnchor = {
      href: "https://www.catenaos.com/records-to-demand#request-sample-pdf",
      getAttribute: (name) => (name === "href" ? "#request-sample-pdf" : null),
      closest: (sel) => (sel === "a[href]" ? samePageAnchor : null),
    };
    assert.equal(isSamePageAnchorTarget(samePageAnchor), true);
  } finally {
    globalThis.window = prevWindow;
    globalThis.document = prevDocument;
  }
});

test("SEO r3/v3 commercial pages emit offline versioned page_viewed, isolated offer dwell, intentional scroll depth, summary, and PostHog-only pricing/sample/walkthrough clicks without preview live ingest", () => {
  const store = new Map();
  const fbqCalls = [];
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  const prevSessionStorage = globalThis.sessionStorage;

  const mockWindow = {
    location: {
      hostname:
        "catena-landing-git-feat-seo-r2-commercial-previews-prime-elixir.vercel.app",
      pathname: "/managed-pre-litigation-services",
      search: "?utm_source=google&utm_medium=organic&r=qa_r3_check",
    },
    __catenaTelemetry: [],
    fbq: (...args) => fbqCalls.push(args),
  };
  const mockDocument = { body: { dataset: {} } };

  globalThis.window = mockWindow;
  globalThis.document = mockDocument;
  globalThis.sessionStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
  };

  try {
    assert.equal(isProductionTelemetryHost(), false);
    assert.equal(
      isPostHogOnlyEvent("site_pricing_clicked"),
      true,
      "site_pricing_clicked must be PostHog-only",
    );
    assert.equal(
      isPostHogOnlyEvent("site_audit_scenario_selected"),
      true,
      "site_audit_scenario_selected must be PostHog-only",
    );

    const routesToCheck = [
      {
        route: "managed-pre-litigation-services",
        path: "/managed-pre-litigation-services",
        expectedPageVersion: "v3",
        expectedSections: [
          "managed-hero",
          "managed-simulated-example",
          "managed-deliverables",
          "managed-firm-boundaries",
          "managed-options-comparison",
          "managed-how-to-start",
        ],
        offerSectionId: "managed-how-to-start",
        pricingCta: "managed_prelit_pricing",
        sampleCta: "managed_prelit_dark_sample",
        walkthroughCta: "managed_prelit_walkthrough",
      },
      {
        route: "personal-injury-demand-preparation",
        path: "/personal-injury-demand-preparation",
        expectedPageVersion: "v3",
        expectedSections: [
          "demand-prep-hero",
          "demand-prep-deliverables",
          "demand-prep-matter-2048-trace",
          "demand-prep-readiness",
          "demand-prep-attorney-boundary",
          "demand-prep-offer",
        ],
        offerSectionId: "demand-prep-offer",
        pricingCta: "demand_prep_pricing",
        sampleCta: "demand_prep_trace_sample",
        walkthroughCta: "demand_prep_walkthrough",
      },
    ];

    for (const item of routesToCheck) {
      const meta = getCommercialRouteMetadata(item.route);
      assert.ok(meta);
      assert.equal(meta.pageVersion, item.expectedPageVersion);
      const sectionIds = meta.sections.map((s) => s.id);
      assert.deepEqual(sectionIds, item.expectedSections);
      mockWindow.location.pathname = item.path;

      const viewId = createSiteViewId();
      setSiteContext({ site_view_id: viewId, page_version: meta.pageVersion });
      initSitePostHog(item.route, {}, { preserveSiteContext: true });

      const tracker = new SitePageTracker({
        sectionIds,
        emit: (name, props, opts) => trackSiteEvent(name, props, opts),
        requireScrollIntent: true,
        initialNowMs: 100_000,
      });

      // Automatic route-change reset from prior footer scroll must emit 0 depth
      tracker.observeViewport(
        {
          scrollY: 1800,
          viewportHeight: 900,
          articleTop: 72 - 1800,
          articleHeight: 3600,
          visibleSections: [
            { id: sectionIds[sectionIds.length - 1], visiblePx: 500, visibleRatio: 0.7 },
          ],
        },
        100_000,
        { isScrollEvent: false },
      );
      for (const [y, ms] of [
        [1200, 100_200],
        [600, 100_400],
        [0, 100_600],
      ]) {
        tracker.observeViewport(
          {
            scrollY: y,
            viewportHeight: 900,
            articleTop: 72 - y,
            articleHeight: 3600,
            visibleSections: [{ id: sectionIds[0], visiblePx: 500, visibleRatio: 0.7 }],
          },
          ms,
          { isScrollEvent: true },
        );
      }

      const beforeIntent = mockWindow.__catenaTelemetry.filter(
        (e) => e.site_view_id === viewId && e.event === "site_scroll_depth",
      );
      assert.deepEqual(
        beforeIntent,
        [],
        `${item.route} must emit 0 depth during automatic reset`,
      );

      // Settle on hero for 2.2s, then intentionally scroll down through all sections including isolated offer
      tracker.tick(102_800);
      tracker.recordScrollIntent(103_000);
      let now = 103_000;
      for (let i = 1; i <= 6; i += 1) {
        now += 400;
        const y = i * 480;
        const secIdx = Math.min(
          sectionIds.length - 1,
          Math.floor((i / 6) * sectionIds.length),
        );
        tracker.observeViewport(
          {
            scrollY: y,
            viewportHeight: 900,
            articleTop: 72 - y,
            articleHeight: 3600,
            visibleSections: [
              { id: sectionIds[secIdx], visiblePx: 520, visibleRatio: 0.7 },
            ],
          },
          now,
          { isScrollEvent: true },
        );
        now += 2100;
        tracker.tick(now);
      }

      trackSiteEvent("site_pricing_clicked", { cta: item.pricingCta });
      trackSiteEvent("brief_inspection_clicked", { cta: item.sampleCta });
      trackSiteEvent("walkthrough_cta_clicked", { cta: item.walkthroughCta });
      tracker.emitExitSummary(now + 400, { endReason: "route_change" });
      clearSiteContext(viewId);
      assert.equal(getActiveSiteContext(), null);

      const evts = mockWindow.__catenaTelemetry.filter(
        (e) => e.site_view_id === viewId,
      );
      assert.equal(
        evts.filter((e) => e.event === "page_viewed").length,
        1,
      );
      assert.deepEqual(
        evts
          .filter((e) => e.event === "site_scroll_depth")
          .map((e) => e.percent),
        [25, 50, 75, 100],
      );
      const viewed = evts
        .filter((e) => e.event === "site_section_viewed")
        .map((e) => e.section_id);
      assert.ok(viewed.includes(sectionIds[0]));
      assert.equal(
        viewed.filter((id) => id === item.offerSectionId).length,
        1,
        `${item.route} must emit isolated offer visibility (${item.offerSectionId}) exactly once`,
      );

      const pricingEvts = evts.filter(
        (e) => e.event === "site_pricing_clicked" && e.cta === item.pricingCta,
      );
      assert.equal(
        pricingEvts.length,
        1,
        `${item.route} must emit exactly one site_pricing_clicked event per click`,
      );
      assert.equal(pricingEvts[0].route, item.route);
      assert.equal(pricingEvts[0].site_view_id, viewId);
      assert.equal(pricingEvts[0].page_version, item.expectedPageVersion);
      assert.equal(pricingEvts[0].utm_source, "google");
      assert.equal(pricingEvts[0].r, "qa_r3_check");

      const summary = evts.find((e) => e.event === "site_read_summary");
      assert.ok(summary);
      assert.equal(summary.max_percent, 100);
      assert.equal(summary.last_section, item.offerSectionId);
      assert.equal(summary.end_reason, "route_change");
      assert.ok(Number(summary.active_seconds) >= 12);

      assert.equal(
        evts.filter(
          (e) =>
            e.event === "brief_inspection_clicked" &&
            e.cta === item.sampleCta,
        ).length,
        1,
      );
      assert.equal(
        evts.filter(
          (e) =>
            e.event === "walkthrough_cta_clicked" &&
            e.cta === item.walkthroughCta,
        ).length,
        1,
      );
      for (const e of evts) {
        assert.equal(e.page_version, item.expectedPageVersion);
        for (const k of Object.keys(e)) {
          assert.equal(k.startsWith("guide_"), false);
        }
      }
    }
    assert.deepEqual(fbqCalls, [], "Meta Pixel must never fire on commercial telemetry");
  } finally {
    clearSiteContext();
    globalThis.window = prevWindow;
    globalThis.document = prevDocument;
    globalThis.sessionStorage = prevSessionStorage;
  }
});
