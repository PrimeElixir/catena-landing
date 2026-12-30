import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  createGuideViewId,
  GuideArticleTracker,
  normalizeGuideSource,
} from "../src/lib/guide-telemetry.ts";
import { GUIDE_1_META } from "../src/data/guide-demand-readiness.ts";
import {
  ATTORNEY_UPDATE_LINES,
  FIVE_FILES_MORNING_ROWS,
  GUIDE_2_COPY_TEMPLATES,
  GUIDE_2_META,
  HANDOFF_CHECKLIST_ROWS,
} from "../src/data/guide-file-handoff.ts";
import {
  clearGuideContext,
  getActiveGuideContext,
  initSitePostHog,
  isProductionTelemetryHost,
  setGuideContext,
  trackSiteEvent,
} from "../src/lib/posthog.ts";
import { isUserScrollKeyEvent } from "../src/lib/site-telemetry.ts";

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

test("normalizeGuideSource categorizes safe campaign and referral data without leaking raw URLs", () => {
  assert.equal(normalizeGuideSource({}), "direct");
  assert.equal(
    normalizeGuideSource({
      referrer: "https://www.catenaos.com/records-to-demand?secret=1",
      currentHostname: "www.catenaos.com",
    }),
    "internal",
  );
  assert.equal(
    normalizeGuideSource({
      referrer: "https://www.google.com/search?q=pi+demand+letter+checklist",
      currentHostname: "www.catenaos.com",
    }),
    "search",
  );
  assert.equal(
    normalizeGuideSource({
      referrer: "https://www.linkedin.com/feed/update/urn:li:activity:12345",
      currentHostname: "www.catenaos.com",
    }),
    "social",
  );
  assert.equal(
    normalizeGuideSource({
      attribution: { qr_batch: "2026-q4-fl", qr_firm: "firm-01" },
      referrer: "https://www.google.com/",
    }),
    "qr",
  );
  assert.equal(
    normalizeGuideSource({
      attribution: { utm_source: "newsletter", utm_medium: "email" },
    }),
    "email",
  );
  assert.equal(
    normalizeGuideSource({
      referrer: "https://floridajusticeassociation.org/resources/prelit",
      currentHostname: "www.catenaos.com",
    }),
    "referral",
  );
  assert.equal(
    normalizeGuideSource({
      referrer: "not-a-valid-url",
      currentHostname: "www.catenaos.com",
    }),
    "unknown",
  );
  assert.equal(
    normalizeGuideSource({
      referrer: "javascript:alert(1)",
      currentHostname: "www.catenaos.com",
    }),
    "unknown",
  );
});

test("idle view emits zero scroll depth, qualifies visible section after 2s, and pauses active_seconds at 30s idle cap", () => {
  const ctx = {
    guide_surface: "article",
    guide_id: GUIDE_1_META.slug,
    guide_version: GUIDE_1_META.version,
    guide_view_id: createGuideViewId(),
  };
  const { events, emit } = createMockBus(ctx);
  const sectionIds = GUIDE_1_META.sections.map((s) => s.id);
  const t0 = 1_000_000;

  const tracker = new GuideArticleTracker({
    sectionIds,
    emit,
    initialNowMs: t0,
    initialVisible: true,
    initialFocused: true,
  });

  tracker.observeViewport(
    {
      scrollY: 0,
      viewportHeight: 900,
      articleTop: 320,
      articleHeight: 8000,
      visibleSections: [
        { id: "why-demand-preparation-stalls", visiblePx: 420, visibleRatio: 0.7 },
      ],
    },
    t0,
    { isScrollEvent: false },
  );

  tracker.tick(t0 + 1500);
  assert.equal(
    events.filter((e) => e.event === "guide_section_viewed").length,
    0,
  );

  tracker.tick(t0 + 2100);
  assert.deepEqual(
    events
      .filter((e) => e.event === "guide_section_viewed")
      .map((e) => e.props.section_id),
    ["why-demand-preparation-stalls"],
  );

  tracker.tick(t0 + 90_000);
  tracker.emitExitSummary(t0 + 90_000, { beacon: true });

  assert.equal(tracker.emitExitSummary(t0 + 91_000), false);

  assert.equal(
    events.filter((e) => e.event === "guide_scroll_depth").length,
    0,
    "Idle view must emit zero guide_scroll_depth events",
  );

  const summaries = events.filter((e) => e.event === "guide_read_summary");
  assert.equal(summaries.length, 1);
  assert.equal(summaries[0].beacon, true);
  assert.equal(summaries[0].props.active_seconds, 30);
  assert.equal(summaries[0].props.last_section, "why-demand-preparation-stalls");
  assert.equal(summaries[0].props.max_percent, 0);
});

test("normal reading emits 25/50/75/100 once each and qualifies sections in order", () => {
  const ctx = {
    guide_surface: "article",
    guide_id: GUIDE_1_META.slug,
    guide_version: GUIDE_1_META.version,
    guide_view_id: createGuideViewId(),
  };
  const { events, emit } = createMockBus(ctx);
  const sectionIds = GUIDE_1_META.sections.map((s) => s.id);
  const t0 = 2_000_000;

  const tracker = new GuideArticleTracker({
    sectionIds,
    emit,
    initialNowMs: t0,
  });

  const articleHeight = 8000;
  const viewportHeight = 900;
  let now = t0;

  for (let y = 0; y <= 7600; y += 500) {
    now += 1200;
    const sectionIdx = Math.min(
      sectionIds.length - 1,
      Math.floor((y / 7600) * sectionIds.length),
    );
    tracker.observeViewport(
      {
        scrollY: y,
        viewportHeight,
        articleTop: 300 - y,
        articleHeight,
        visibleSections: [
          { id: sectionIds[sectionIdx], visiblePx: 500, visibleRatio: 0.6 },
        ],
      },
      now,
      { isScrollEvent: y > 0 },
    );
    if (y % 1500 === 0) {
      now += 2200;
      tracker.tick(now);
    }
  }

  tracker.emitExitSummary(now + 500);

  const depthPercents = events
    .filter((e) => e.event === "guide_scroll_depth")
    .map((e) => e.props.percent);
  assert.deepEqual(depthPercents, [25, 50, 75, 100]);

  const summaries = events.filter((e) => e.event === "guide_read_summary");
  assert.equal(summaries.length, 1);
  assert.equal(summaries[0].props.max_percent, 100);
  assert.equal(summaries[0].props.last_section, "staff-checklist");
  assert.ok(Number(summaries[0].props.active_seconds) > 20);
});

test("anchor jump straight to staff-checklist skips intermediate milestones and backscroll only credits visited slices", () => {
  const ctx = {
    guide_surface: "article",
    guide_id: GUIDE_1_META.slug,
    guide_version: GUIDE_1_META.version,
    guide_view_id: createGuideViewId(),
  };
  const { events, emit } = createMockBus(ctx);
  const sectionIds = GUIDE_1_META.sections.map((s) => s.id);
  const t0 = 3_000_000;

  const tracker = new GuideArticleTracker({
    sectionIds,
    emit,
    initialNowMs: t0,
  });

  tracker.observeViewport(
    {
      scrollY: 0,
      viewportHeight: 900,
      articleTop: 300,
      articleHeight: 8000,
      visibleSections: [
        { id: "why-demand-preparation-stalls", visiblePx: 400, visibleRatio: 0.6 },
      ],
    },
    t0,
    { isScrollEvent: false },
  );

  tracker.notifyAnchorJump(t0 + 400);
  tracker.observeViewport(
    {
      scrollY: 7200,
      viewportHeight: 900,
      articleTop: 300 - 7200,
      articleHeight: 8000,
      visibleSections: [
        { id: "staff-checklist", visiblePx: 650, visibleRatio: 0.8 },
      ],
    },
    t0 + 700,
    { isScrollEvent: true },
  );

  tracker.tick(t0 + 3000);

  assert.equal(
    events.filter((e) => e.event === "guide_scroll_depth").length,
    0,
    "Direct jump to checklist must not emit skipped scroll depth milestones",
  );
  assert.deepEqual(
    events
      .filter((e) => e.event === "guide_section_viewed")
      .map((e) => e.props.section_id),
    ["staff-checklist"],
  );

  tracker.clearAnchorJump(t0 + 3500);
  tracker.observeViewport(
    {
      scrollY: 6600,
      viewportHeight: 900,
      articleTop: 300 - 6600,
      articleHeight: 8000,
      visibleSections: [
        { id: "completed-scorecard", visiblePx: 500, visibleRatio: 0.55 },
      ],
    },
    t0 + 3600,
    { isScrollEvent: true },
  );
  tracker.tick(t0 + 5800);

  assert.deepEqual(
    events
      .filter((e) => e.event === "guide_section_viewed")
      .map((e) => e.props.section_id),
    ["staff-checklist", "completed-scorecard"],
  );

  const depthPercents = events
    .filter((e) => e.event === "guide_scroll_depth")
    .map((e) => e.props.percent);
  assert.equal(depthPercents.includes(75), false);
  assert.equal(depthPercents.includes(100), false);

  tracker.emitExitSummary(t0 + 6000);
  const summary = events.find((e) => e.event === "guide_read_summary");
  assert.ok(summary);
  assert.equal(summary.props.last_section, "completed-scorecard");
  assert.ok(Number(summary.props.max_percent) < 50);
});

test("hidden tab and blur pause active_seconds and cancel incomplete section dwell without premature exit summary", () => {
  const ctx = {
    guide_surface: "article",
    guide_id: GUIDE_1_META.slug,
    guide_version: GUIDE_1_META.version,
    guide_view_id: createGuideViewId(),
  };
  const { events, emit } = createMockBus(ctx);
  const sectionIds = GUIDE_1_META.sections.map((s) => s.id);
  const t0 = 4_000_000;

  const tracker = new GuideArticleTracker({
    sectionIds,
    emit,
    initialNowMs: t0,
  });

  tracker.observeViewport(
    {
      scrollY: 0,
      viewportHeight: 900,
      articleTop: 300,
      articleHeight: 8000,
      visibleSections: [
        { id: "why-demand-preparation-stalls", visiblePx: 450, visibleRatio: 0.7 },
      ],
    },
    t0,
    { isScrollEvent: false },
  );

  tracker.setVisibility(false, t0 + 1200);
  tracker.tick(t0 + 25_000);

  assert.equal(
    events.filter((e) => e.event === "guide_read_summary").length,
    0,
  );
  assert.equal(
    events.filter((e) => e.event === "guide_section_viewed").length,
    0,
  );

  tracker.setVisibility(true, t0 + 25_000);
  tracker.tick(t0 + 26_500);
  assert.equal(
    events.filter((e) => e.event === "guide_section_viewed").length,
    0,
  );

  tracker.tick(t0 + 27_200);
  assert.deepEqual(
    events
      .filter((e) => e.event === "guide_section_viewed")
      .map((e) => e.props.section_id),
    ["why-demand-preparation-stalls"],
  );

  tracker.emitExitSummary(t0 + 28_000);
  const summary = events.find((e) => e.event === "guide_read_summary");
  assert.ok(summary);
  assert.equal(summary.props.active_seconds, 4);
});

test("second synthetic guide fixture inherits full guide tracking from metadata without Guide 1 hardcoding", () => {
  const syntheticGuide = {
    slug: "synthetic-lien-resolution-audit",
    version: "r1",
    routeTag: "guide-synthetic-lien-resolution-audit",
    sections: [
      { id: "lien-intake", label: "1. Lien intake" },
      { id: "balance-check", label: "2. Balance check" },
      { id: "closing-audit", label: "3. Closing audit" },
    ],
  };

  const viewId = createGuideViewId();
  const ctx = {
    guide_surface: "article",
    guide_id: syntheticGuide.slug,
    guide_version: syntheticGuide.version,
    guide_view_id: viewId,
  };
  const { events, emit } = createMockBus(ctx);
  const t0 = 5_000_000;

  const tracker = new GuideArticleTracker({
    sectionIds: syntheticGuide.sections.map((s) => s.id),
    emit,
    initialNowMs: t0,
  });

  const positions = [
    { y: 0, sec: "lien-intake", scroll: false },
    { y: 700, sec: "lien-intake", scroll: true },
    { y: 1400, sec: "balance-check", scroll: true },
    { y: 2100, sec: "closing-audit", scroll: true },
    { y: 2500, sec: "closing-audit", scroll: true },
  ];

  let now = t0;
  for (const step of positions) {
    now += 1000;
    tracker.observeViewport(
      {
        scrollY: step.y,
        viewportHeight: 800,
        articleTop: 200 - step.y,
        articleHeight: 3000,
        visibleSections: [{ id: step.sec, visiblePx: 500, visibleRatio: 0.7 }],
      },
      now,
      { isScrollEvent: step.scroll },
    );
    now += 2100;
    tracker.tick(now);
  }

  tracker.emitExitSummary(now + 500);

  assert.ok(events.length >= 7);
  for (const evt of events) {
    assert.equal(evt.props.guide_surface, "article");
    assert.equal(evt.props.guide_id, "synthetic-lien-resolution-audit");
    assert.equal(evt.props.guide_version, "r1");
    assert.equal(evt.props.guide_view_id, viewId);
  }

  assert.deepEqual(
    events
      .filter((e) => e.event === "guide_section_viewed")
      .map((e) => e.props.section_id),
    ["lien-intake", "balance-check", "closing-audit"],
  );
  assert.deepEqual(
    events
      .filter((e) => e.event === "guide_scroll_depth")
      .map((e) => e.props.percent),
    [25, 50, 75, 100],
  );
  const summary = events.find((e) => e.event === "guide_read_summary");
  assert.ok(summary);
  assert.equal(summary.props.last_section, "closing-audit");
  assert.equal(summary.props.max_percent, 100);
});

test("GuideArticleTracker updates last_section on >=2s revisit without duplicating guide_section_viewed, ignores <2s revisit, and ignores hidden scrolls", () => {
  const ctx = {
    guide_surface: "article",
    guide_id: GUIDE_1_META.slug,
    guide_version: GUIDE_1_META.version,
    guide_view_id: createGuideViewId(),
  };
  const { events, emit } = createMockBus(ctx);
  const sectionIds = GUIDE_1_META.sections.map((s) => s.id);
  const t0 = 6_000_000;

  const tracker = new GuideArticleTracker({
    sectionIds,
    emit,
    initialNowMs: t0,
  });

  // 1. Dwell 3s on section 1
  tracker.observeViewport(
    {
      scrollY: 0,
      viewportHeight: 900,
      articleTop: 200,
      articleHeight: 6000,
      visibleSections: [
        { id: "why-demand-preparation-stalls", visiblePx: 450, visibleRatio: 0.7 },
      ],
    },
    t0,
    { isScrollEvent: false },
  );
  tracker.tick(t0 + 3000);

  // 2. Scroll to section 2 and dwell 3s
  tracker.observeViewport(
    {
      scrollY: 1000,
      viewportHeight: 900,
      articleTop: -800,
      articleHeight: 6000,
      visibleSections: [{ id: "scorecard", visiblePx: 500, visibleRatio: 0.7 }],
    },
    t0 + 3500,
    { isScrollEvent: true },
  );
  tracker.tick(t0 + 6500);

  // 3. Revisit section 1 briefly (<2s) -> last_section stays "scorecard"
  tracker.observeViewport(
    {
      scrollY: 100,
      viewportHeight: 900,
      articleTop: 100,
      articleHeight: 6000,
      visibleSections: [
        { id: "why-demand-preparation-stalls", visiblePx: 450, visibleRatio: 0.7 },
      ],
    },
    t0 + 7000,
    { isScrollEvent: true },
  );
  tracker.tick(t0 + 8500);
  assert.equal(tracker.getSnapshot(t0 + 8500).lastSection, "scorecard");

  // 4. Continue staying on section 1 past 2s (3s total revisit) -> last_section updates, NO duplicate reach event
  tracker.tick(t0 + 10_000);
  assert.equal(
    tracker.getSnapshot(t0 + 10_000).lastSection,
    "why-demand-preparation-stalls",
  );

  // 5. Hide tab and fire 6 scroll movements across the article -> 0 extra scroll depth, 0 active time added
  const depthBeforeHidden = events.filter(
    (e) => e.event === "guide_scroll_depth",
  ).length;
  tracker.setVisibility(false, t0 + 10_000);
  for (let i = 1; i <= 6; i += 1) {
    const y = i * 900;
    tracker.observeViewport(
      {
        scrollY: y,
        viewportHeight: 900,
        articleTop: 200 - y,
        articleHeight: 6000,
        visibleSections: [
          { id: "staff-checklist", visiblePx: 500, visibleRatio: 0.7 },
        ],
      },
      t0 + 10_000 + i * 1000,
      { isScrollEvent: true },
    );
  }
  assert.equal(
    events.filter((e) => e.event === "guide_scroll_depth").length,
    depthBeforeHidden,
    "Hidden scrolls must never emit guide_scroll_depth milestones",
  );

  tracker.emitExitSummary(t0 + 17_000, { beacon: true });

  const reachEvents = events
    .filter((e) => e.event === "guide_section_viewed")
    .map((e) => e.props.section_id);
  assert.deepEqual(reachEvents, [
    "why-demand-preparation-stalls",
    "scorecard",
  ]);
  const summary = events.find((e) => e.event === "guide_read_summary");
  assert.ok(summary);
  assert.equal(summary.props.last_section, "why-demand-preparation-stalls");
  assert.equal(summary.props.active_seconds, 10);
});

test("posthog context wiring attaches guide context to index, article, and header actions, clears on route exit, and blocks preview/local ingestion", () => {
  const store = new Map();
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  const prevSessionStorage = globalThis.sessionStorage;

  const mockSessionStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => {
      store.set(k, String(v));
    },
  };

  const mockWindow = {
    location: {
      hostname: "catena-landing-git-feat-guides-preview-guide-1-r7-prime-elixir.vercel.app",
      pathname: "/guides",
      search: "?utm_source=linkedin&utm_medium=social",
    },
    __catenaTelemetry: [],
  };
  const mockDocument = {
    body: { dataset: {} },
  };

  globalThis.window = mockWindow;
  globalThis.document = mockDocument;
  globalThis.sessionStorage = mockSessionStorage;

  try {
    // 1. Preview and local hosts must fail closed for PostHog network ingestion
    assert.equal(isProductionTelemetryHost(), false);
    mockWindow.location.hostname = "127.0.0.1";
    assert.equal(isProductionTelemetryHost(), false);
    mockWindow.location.hostname = "www.catenaos.com";
    assert.equal(isProductionTelemetryHost(), true);
    mockWindow.location.hostname = "catenaos.com";
    assert.equal(isProductionTelemetryHost(), true);
    mockWindow.location.hostname =
      "catena-landing-git-feat-guides-preview-guide-1-r7-prime-elixir.vercel.app";

    // 2. Guides index view + sample click
    const indexViewId = createGuideViewId();
    setGuideContext({
      guide_surface: "index",
      guide_id: "index",
      guide_version: "v1",
      guide_view_id: indexViewId,
    });
    initSitePostHog(
      "guides",
      { guide_source: "social" },
      { preserveGuideContext: true },
    );
    trackSiteEvent("guide_sample_clicked", {
      placement: "index_standards_card",
    });

    // 3. Guide 1 article view + header CTA + copy + 3 print scopes + checklist events
    clearGuideContext(indexViewId);
    mockWindow.location.pathname = GUIDE_1_META.href;
    const articleViewId = createGuideViewId();
    setGuideContext({
      guide_surface: "article",
      guide_id: GUIDE_1_META.slug,
      guide_version: GUIDE_1_META.version,
      guide_view_id: articleViewId,
    });
    initSitePostHog(
      GUIDE_1_META.routeTag,
      { guide_source: "social" },
      { preserveGuideContext: true },
    );
    trackSiteEvent("walkthrough_cta_clicked", { cta: "nav_walkthrough" });
    trackSiteEvent("guide_template_copied", { template: "scorecard" });
    trackSiteEvent("guide_printed", { scope: "scorecard" });
    trackSiteEvent("guide_printed", { scope: "checklist" });
    trackSiteEvent("guide_printed", { scope: "full" });
    trackSiteEvent("guide_checklist_started");
    trackSiteEvent("guide_checklist_completed");

    // 4. Route exit to non-guide page (/records-to-demand) clears guide context completely
    clearGuideContext(articleViewId);
    assert.equal(getActiveGuideContext(), null);
    mockWindow.location.pathname = "/records-to-demand";
    mockWindow.location.search = "";
    initSitePostHog("records-to-demand");
    trackSiteEvent("binder_tab_selected", { tab: "gaps" });

    const buf = mockWindow.__catenaTelemetry;

    // Verify index page_viewed carries index context + guide_source + utm attribution
    const indexView = buf.find(
      (e) => e.event === "page_viewed" && e.route === "guides",
    );
    assert.ok(indexView);
    assert.equal(indexView.guide_surface, "index");
    assert.equal(indexView.guide_id, "index");
    assert.equal(indexView.guide_version, "v1");
    assert.equal(indexView.guide_view_id, indexViewId);
    assert.equal(indexView.guide_source, "social");
    assert.equal(indexView.utm_source, "linkedin");

    // Verify header walkthrough CTA fired while on Guide 1 inherits article context once
    const headerWalkthrough = buf.filter(
      (e) => e.event === "walkthrough_cta_clicked" && e.cta === "nav_walkthrough",
    );
    assert.equal(headerWalkthrough.length, 1);
    assert.equal(headerWalkthrough[0].guide_surface, "article");
    assert.equal(headerWalkthrough[0].guide_id, GUIDE_1_META.slug);
    assert.equal(headerWalkthrough[0].guide_version, "r7");
    assert.equal(headerWalkthrough[0].guide_view_id, articleViewId);

    // Verify all 3 print scopes carry guide context
    const printScopes = buf
      .filter((e) => e.event === "guide_printed")
      .map((e) => e.scope);
    assert.deepEqual(printScopes, ["scorecard", "checklist", "full"]);

    // Verify ZERO guide_* properties leak onto /records-to-demand events
    const nonGuideEvents = buf.filter((e) => e.route === "records-to-demand");
    assert.equal(nonGuideEvents.length, 2);
    for (const evt of nonGuideEvents) {
      for (const key of Object.keys(evt)) {
        assert.equal(
          key.startsWith("guide_"),
          false,
          `Non-guide event ${evt.event} leaked property ${key}`,
        );
      }
    }
  } finally {
    clearGuideContext();
    globalThis.window = prevWindow;
    globalThis.document = prevDocument;
    globalThis.sessionStorage = prevSessionStorage;
  }
});

test("GuideArticleTracker with requireScrollIntent ignores automatic bottom-to-top route reset and credits deliberate keyboard/wheel/touch scroll without a time cutoff", () => {
  const ctx = {
    guide_surface: "article",
    guide_id: GUIDE_1_META.slug,
    guide_version: GUIDE_1_META.version,
    guide_view_id: createGuideViewId(),
  };
  const { events, emit } = createMockBus(ctx);
  const sectionIds = GUIDE_1_META.sections.map((s) => s.id);
  const t0 = 9_000_000;

  const tracker = new GuideArticleTracker({
    sectionIds,
    emit,
    requireScrollIntent: true,
    initialNowMs: t0,
  });

  // Simulate arriving from a scrolled-down footer and automatically resetting to y=0
  tracker.observeViewport(
    {
      scrollY: 7000,
      viewportHeight: 900,
      articleTop: 300 - 7000,
      articleHeight: 8000,
      visibleSections: [
        { id: "staff-checklist", visiblePx: 600, visibleRatio: 0.8 },
      ],
    },
    t0,
    { isScrollEvent: false },
  );

  for (const [y, ms, secId] of [
    [5600, 200, "completed-scorecard"],
    [4200, 400, "worked-example"],
    [2800, 600, "handoff-decisions"],
    [1400, 800, "scorecard"],
    [0, 960, "why-demand-preparation-stalls"],
  ]) {
    tracker.observeViewport(
      {
        scrollY: y,
        viewportHeight: 900,
        articleTop: 300 - y,
        articleHeight: 8000,
        visibleSections: [{ id: secId, visiblePx: 500, visibleRatio: 0.65 }],
      },
      t0 + ms,
      { isScrollEvent: true },
    );
  }

  assert.deepEqual(
    events.filter((e) => e.event === "guide_scroll_depth"),
    [],
    "Automatic route-change scroll reset must not emit guide_scroll_depth milestones",
  );
  assert.deepEqual(
    events.filter((e) => e.event === "guide_section_viewed"),
    [],
    "Transient sections during automatic scroll reset must not qualify dwell",
  );

  // Deliberate user scroll immediately after settling credits 25/50/75/100 cleanly
  tracker.recordScrollIntent(t0 + 1100);
  let now = t0 + 1200;
  for (let y = 600; y <= 7600; y += 600) {
    now += 150;
    tracker.observeViewport(
      {
        scrollY: y,
        viewportHeight: 900,
        articleTop: 300 - y,
        articleHeight: 8000,
        visibleSections: [
          {
            id: y >= 7000 ? "staff-checklist" : "scorecard",
            visiblePx: 500,
            visibleRatio: 0.65,
          },
        ],
      },
      now,
      { isScrollEvent: true },
    );
  }
  tracker.tick(now + 2200);
  tracker.emitExitSummary(now + 2400);

  assert.deepEqual(
    events
      .filter((e) => e.event === "guide_scroll_depth")
      .map((e) => e.props.percent),
    [25, 50, 75, 100],
  );
  assert.deepEqual(
    events
      .filter((e) => e.event === "guide_section_viewed")
      .map((e) => e.props.section_id),
    ["staff-checklist"],
  );
  const summary = events.find((e) => e.event === "guide_read_summary");
  assert.ok(summary);
  assert.equal(summary.props.max_percent, 100);
  assert.equal(summary.props.last_section, "staff-checklist");
});

test("GuideArticleTracker credits Space and PageDown identically when a focused ordinary link scrolls the viewport, and zero depth when viewport does not move", () => {
  const sectionIds = GUIDE_1_META.sections.map((s) => s.id);
  const linkTarget = {
    closest: (sel) => (sel.includes("a[href]") ? {} : null),
  };

  const runKey = (key, moveViewport) => {
    const ctx = {
      guide_surface: "article",
      guide_id: GUIDE_1_META.slug,
      guide_version: GUIDE_1_META.version,
      guide_view_id: createGuideViewId(),
    };
    const { events, emit } = createMockBus(ctx);
    const t0 = 9_500_000;
    const tracker = new GuideArticleTracker({
      sectionIds,
      emit,
      requireScrollIntent: true,
      initialNowMs: t0,
    });

    tracker.observeViewport(
      {
        scrollY: 0,
        viewportHeight: 911,
        articleTop: 268,
        articleHeight: 4200,
        visibleSections: [
          {
            id: "why-demand-preparation-stalls",
            visiblePx: 450,
            visibleRatio: 0.7,
          },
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
    assert.equal(isUserScrollKeyEvent(keyEvent), true);
    tracker.recordScrollIntent(t0 + 400);

    if (moveViewport) {
      for (let step = 1; step <= 12; step += 1) {
        const y = (1200 * step) / 12;
        tracker.observeViewport(
          {
            scrollY: y,
            viewportHeight: 911,
            articleTop: 268 - y,
            articleHeight: 4200,
            visibleSections: [
              { id: "scorecard", visiblePx: 500, visibleRatio: 0.65 },
            ],
          },
          t0 + 400 + step * 30,
          { isScrollEvent: true },
        );
      }
    } else {
      tracker.tick(t0 + 2500);
    }

    tracker.emitExitSummary(t0 + 3000);
    return {
      depths: events
        .filter((e) => e.event === "guide_scroll_depth")
        .map((e) => e.props.percent),
      summary: events.find((e) => e.event === "guide_read_summary"),
    };
  };

  const spaceMoved = runKey(" ", true);
  const pageDownMoved = runKey("PageDown", true);
  const spaceNoMove = runKey(" ", false);

  assert.deepEqual(spaceMoved.depths, [25]);
  assert.deepEqual(pageDownMoved.depths, [25]);
  assert.equal(
    spaceMoved.summary?.props.max_percent,
    pageDownMoved.summary?.props.max_percent,
  );
  assert.deepEqual(spaceNoMove.depths, []);
  assert.equal(spaceNoMove.summary?.props.max_percent, 0);
});

test("Guide 2 r4 metadata, approved copy, source links, no-premature-date guard, and telemetry wiring", () => {
  assert.equal(GUIDE_2_META.slug, "personal-injury-file-handoff-checklist");
  assert.equal(GUIDE_2_META.version, "r4");
  assert.equal(GUIDE_2_META.routeTag, "guide-file-handoff-checklist");
  assert.equal(
    GUIDE_2_META.href,
    "/guides/personal-injury-file-handoff-checklist",
  );
  assert.equal(
    GUIDE_2_META.searchTitle,
    "Personal Injury File Handoff Checklist for Law Firms",
  );
  assert.equal(
    GUIDE_2_META.description,
    "Use this checklist when a paralegal leaves a personal injury firm. Find promised calls, verify records requests and confirm who owns each reminder.",
  );
  assert.equal("publishedDate" in GUIDE_2_META, false);
  assert.equal(HANDOFF_CHECKLIST_ROWS.length, 8);
  assert.equal(FIVE_FILES_MORNING_ROWS.length, 5);
  assert.equal(ATTORNEY_UPDATE_LINES.length, 4);
  assert.ok(GUIDE_2_COPY_TEMPLATES.handoffChecklist.includes("Who accepted, when and where is the reminder?"));
  assert.ok(GUIDE_2_COPY_TEMPLATES.attorneyUpdate.includes("Coverage"));

  const pageSrc = readFileSync(
    path.join(
      process.cwd(),
      "src/app/guides/personal-injury-file-handoff-checklist/page.tsx",
    ),
    "utf8",
  );
  assert.ok(
    pageSrc.includes(
      "https://assets.osbplf.org/forms/practice_forms/checklist-for-departing-staff.pdf",
    ),
  );
  assert.ok(
    pageSrc.includes(
      "https://lawyersmutualnc.com/article/calendar-and-docket-basics/",
    ),
  );
  assert.ok(
    pageSrc.includes('href="/guides/personal-injury-demand-letter-checklist"'),
  );
  assert.equal(pageSrc.includes("datePublished"), false);
  assert.equal(pageSrc.includes("2027-01-04"), false);
  assert.equal(pageSrc.includes("January 4"), false);
  assert.equal(pageSrc.includes("guide-closing-panel"), false);
  assert.equal(pageSrc.includes("Book a walkthrough"), false);
  assert.equal(pageSrc.includes("\u2014"), false);
  assert.ok(pageSrc.includes("GuideStepSequence"));
  assert.ok(pageSrc.includes("GuideFiveFileTimeline"));
  assert.equal(pageSrc.includes("guide-jump-chip"), false);

  const timelineSrc = readFileSync(
    path.join(
      process.cwd(),
      "src/components/GuideFiveFileTimeline.tsx",
    ),
    "utf8",
  );
  assert.ok(timelineSrc.includes("Thu, Oct 14, 2027"));
  assert.ok(timelineSrc.includes("18 days elapsed"));
  assert.ok(timelineSrc.includes("Start date unknown"));
  assert.ok(timelineSrc.includes("Report lists Jo"));
  assert.ok(timelineSrc.includes("Former paralegal") || timelineSrc.includes("former paralegal"));
  assert.ok(timelineSrc.includes("17d"));
  assert.equal(timelineSrc.includes("\u2014"), false);

  const stepSeqSrc = readFileSync(
    path.join(process.cwd(), "src/components/GuideStepSequence.tsx"),
    "utf8",
  );
  assert.ok(stepSeqSrc.includes("useState<string | null>(null)"));
  assert.equal(stepSeqSrc.includes("\u2014"), false);

  // Verify GuideArticleTracker inherits Guide 2 r4 metadata cleanly
  const viewId = createGuideViewId();
  const ctx = {
    guide_surface: "article",
    guide_id: GUIDE_2_META.slug,
    guide_version: GUIDE_2_META.version,
    guide_view_id: viewId,
  };
  const { events, emit } = createMockBus(ctx);
  const t0 = 10_000_000;
  const tracker = new GuideArticleTracker({
    sectionIds: GUIDE_2_META.sections.map((s) => s.id),
    emit,
    initialNowMs: t0,
  });

  let now = t0;
  for (const [idx, sec] of GUIDE_2_META.sections.entries()) {
    const y = idx * 800;
    now += 800;
    tracker.observeViewport(
      {
        scrollY: y,
        viewportHeight: 850,
        articleTop: 220 - y,
        articleHeight: 3200,
        visibleSections: [{ id: sec.id, visiblePx: 520, visibleRatio: 0.7 }],
      },
      now,
      { isScrollEvent: idx > 0 },
    );
    now += 2200;
    tracker.tick(now);
  }
  tracker.emitExitSummary(now + 400);

  assert.deepEqual(
    events
      .filter((e) => e.event === "guide_section_viewed")
      .map((e) => e.props.section_id),
    [
      "find-the-promises",
      "handoff-checklist",
      "five-files-example",
      "attorney-update",
    ],
  );
  const summary = events.find((e) => e.event === "guide_read_summary");
  assert.ok(summary);
  assert.equal(summary.props.guide_id, "personal-injury-file-handoff-checklist");
  assert.equal(summary.props.guide_version, "r4");
  assert.equal(summary.props.last_section, "attorney-update");
});

test("390 px /records-to-demand .rtd-guide-bridge-links allows flex wrapping without fixed flex-shrink: 0 overflow", () => {
  for (const relPath of ["src/app/globals.css", "src/app/guides/guides.css"]) {
    const css = readFileSync(path.join(process.cwd(), relPath), "utf8");
    const blockMatch = css.match(/\.rtd-guide-bridge-links\s*\{[^}]*\}/);
    assert.ok(blockMatch, `Missing .rtd-guide-bridge-links rule in ${relPath}`);
    assert.equal(
      blockMatch[0].includes("flex-shrink: 0"),
      false,
      `${relPath} must not set flex-shrink: 0 on .rtd-guide-bridge-links`,
    );
    assert.ok(
      blockMatch[0].includes("min-width: 0"),
      `${relPath} must set min-width: 0 on .rtd-guide-bridge-links`,
    );
    assert.ok(
      blockMatch[0].includes("max-width: 100%"),
      `${relPath} must set max-width: 100% on .rtd-guide-bridge-links`,
    );
  }
});
