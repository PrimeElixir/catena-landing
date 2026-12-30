export type GuideSurface = "article" | "index";

export type GuideSourceCategory =
  | "direct"
  | "internal"
  | "search"
  | "social"
  | "email"
  | "qr"
  | "referral"
  | "campaign"
  | "unknown";

export interface GuideTelemetryContext {
  guide_surface: GuideSurface;
  guide_id: string;
  guide_version: string;
  guide_view_id: string;
}

export interface GuideSectionDefinition {
  readonly id: string;
  readonly label: string;
}

export interface GuideTrackingMetadata {
  readonly slug: string;
  readonly version: string;
  readonly routeTag?: string;
  readonly sections: readonly GuideSectionDefinition[];
}

export interface ArticleViewportMeasurement {
  scrollY: number;
  viewportHeight: number;
  articleTop: number;
  articleHeight: number;
  /** True when a modal dialog (e.g. FilmModal or ProofDrawer) obscures the page */
  isObscured?: boolean;
  /** Fraction (0..1) of each section currently visible in the reading viewport, or visible height in px */
  visibleSections: ReadonlyArray<{
    id: string;
    visiblePx: number;
    visibleRatio: number;
  }>;
}

export type GuideEventEmitter = (
  eventName: string,
  props?: Record<string, unknown>,
  options?: { beacon?: boolean },
) => void;

export const GUIDE_SCROLL_MILESTONES = [25, 50, 75, 100] as const;
export const GUIDE_SECTION_DWELL_MS = 2000;
export const GUIDE_IDLE_TIMEOUT_MS = 30000;
export const GUIDE_ANCHOR_JUMP_WINDOW_MS = 1400;

const BUCKET_COUNT = 20; // 5% increments of article body

/**
 * Generate a random, page-scoped guide view identifier.
 * Never persisted across navigations or storage.
 */
export function createGuideViewId(): string {
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return globalThis.crypto.randomUUID();
  }
  const randA = Math.random().toString(36).slice(2, 10);
  const randB = Math.random().toString(36).slice(2, 10);
  return `gv_${Date.now().toString(36)}_${randA}${randB}`;
}

const SEARCH_HOST_PATTERN =
  /(^|\.)(google\.|bing\.com|duckduckgo\.com|search\.yahoo\.com|ecosia\.org|search\.brave\.com|perplexity\.ai|chatgpt\.com|claude\.ai)/i;
const SOCIAL_HOST_PATTERN =
  /(^|\.)(linkedin\.com|lnkd\.in|t\.co|twitter\.com|x\.com|facebook\.com|fb\.com|instagram\.com|reddit\.com|youtube\.com|youtu\.be)/i;
const EMAIL_HOST_PATTERN =
  /(^|\.)(mail\.google\.com|outlook\.live\.com|outlook\.office\.com|mail\.yahoo\.com|mail\.proton\.me)/i;
const INTERNAL_CATENA_HOSTS = new Set(["catenaos.com", "www.catenaos.com"]);

/**
 * Normalize safe campaign or referral metadata into a closed category.
 * Never returns raw URLs, query parameters, or personal data.
 */
export function normalizeGuideSource(input: {
  attribution?: Record<string, string>;
  referrer?: string;
  currentHostname?: string;
}): GuideSourceCategory {
  const attr = input.attribution ?? {};

  if (attr.qr_batch || attr.qr_firm) {
    return "qr";
  }

  const campaignSignals = [
    attr.utm_medium,
    attr.utm_source,
    attr.utm_campaign,
    attr.r,
    attr.ref,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (campaignSignals) {
    if (/\b(qr|mailer|postcard|print)\b/.test(campaignSignals)) return "qr";
    if (/\b(email|e-mail|newsletter|mail)\b/.test(campaignSignals)) {
      return "email";
    }
    if (
      /\b(linkedin|social|organic_social|paid_social|twitter|x|facebook|reddit|youtube)\b/.test(
        campaignSignals,
      )
    ) {
      return "social";
    }
    if (
      /\b(google|bing|duckduckgo|search|organic|seo|sem|cpc|ppc|perplexity)\b/.test(
        campaignSignals,
      )
    ) {
      return "search";
    }
    if (/\b(referral|partner|publication|bar|association)\b/.test(campaignSignals)) {
      return "referral";
    }
    return "campaign";
  }

  const rawReferrer = (input.referrer ?? "").trim();
  if (!rawReferrer) {
    return "direct";
  }

  try {
    const parsed = new URL(rawReferrer);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "unknown";
    }
    const refHost = parsed.hostname.toLowerCase();
    const curHost = (input.currentHostname ?? "").toLowerCase();

    if (
      (curHost && refHost === curHost) ||
      INTERNAL_CATENA_HOSTS.has(refHost)
    ) {
      return "internal";
    }
    if (SEARCH_HOST_PATTERN.test(refHost)) return "search";
    if (SOCIAL_HOST_PATTERN.test(refHost)) return "social";
    if (EMAIL_HOST_PATTERN.test(refHost)) return "email";
    return "referral";
  } catch {
    return "unknown";
  }
}

export type ReadSummaryEndReason = "route_change" | "pagehide";

export interface ContentEngagementEventNames {
  readonly sectionViewed: string;
  readonly scrollDepth: string;
  readonly readSummary: string;
}

export interface ContentEngagementTrackerOptions {
  sectionIds: readonly string[];
  emit: GuideEventEmitter;
  eventNames: ContentEngagementEventNames;
  includeEndReason?: boolean;
  trackScrollDepth?: boolean;
  /**
   * When true, scroll depth milestones only accrue after explicit user scroll
   * intent (wheel, touchmove, scroll keys, or scrollbar pointer interaction).
   * Prevents automatic route-change scroll resets or browser scroll restoration
   * from minting false scroll depth without relying on a time cutoff.
   */
  requireScrollIntent?: boolean;
  sectionDwellMs?: number;
  idleTimeoutMs?: number;
  anchorJumpWindowMs?: number;
  initialNowMs: number;
  initialVisible?: boolean;
  initialFocused?: boolean;
}

export interface GuideArticleTrackerOptions {
  sectionIds: readonly string[];
  emit: GuideEventEmitter;
  requireScrollIntent?: boolean;
  sectionDwellMs?: number;
  idleTimeoutMs?: number;
  anchorJumpWindowMs?: number;
  initialNowMs: number;
  initialVisible?: boolean;
  initialFocused?: boolean;
}

const SHORT_PAGE_OVERFLOW_TOLERANCE_PX = 24;
const LAYOUT_SHIFT_RESET_RATIO = 0.1;

/**
 * Shared pure state machine for content engagement telemetry across Guides
 * and commercial pages:
 * - Organic scroll depth (25/50/75/100) against main content without crediting
 *   anchor-jumped sections, while handling short scrollable pages, non-scrollable
 *   viewports, and dynamic layout height changes cleanly
 * - 2-second continuous visible + focused section dwell per stable section_id
 * - Active reading clock pausing when hidden, unfocused, during separate video
 *   playback, or idle >= 30s
 * - Single best-effort read summary guarded against duplicate lifecycle signals
 */
export class ContentEngagementTracker {
  private readonly sectionIds: readonly string[];
  private readonly emit: GuideEventEmitter;
  private readonly eventNames: ContentEngagementEventNames;
  private readonly includeEndReason: boolean;
  private readonly trackScrollDepth: boolean;
  private readonly requireScrollIntent: boolean;
  private readonly sectionDwellMs: number;
  private readonly idleTimeoutMs: number;
  private readonly anchorJumpWindowMs: number;

  private visible: boolean;
  private focused: boolean;
  private obscured = false;
  private mediaPlaying = false;
  private lastActivityMs: number;
  private lastTickMs: number;
  private activeMs = 0;

  private anchorJumpUntilMs = 0;
  private hasUserScrollIntent: boolean;
  private pendingAutomaticScrollReset = false;
  private hasOrganicScroll = false;
  private lastScrollY: number | null = null;
  private lastBottomRatio: number | null = null;
  private lastArticleHeight: number | null = null;
  private initialRestingRange: { topRatio: number; bottomRatio: number } | null =
    null;
  private seededInitialRange = false;
  private readonly coveredBuckets = new Set<number>();
  private readonly emittedMilestones = new Set<number>();
  private maxPercent = 0;

  private readonly qualifiedSections = new Set<string>();
  private readonly qualifiedInCurrentAppearance = new Set<string>();
  private readonly sectionVisibleSince = new Map<string, number>();
  private lastQualifiedSection = "none";
  private lastVisibleSectionIds = new Set<string>();

  private summaryEmitted = false;

  constructor(options: ContentEngagementTrackerOptions) {
    this.sectionIds = options.sectionIds;
    this.emit = options.emit;
    this.eventNames = options.eventNames;
    this.includeEndReason = Boolean(options.includeEndReason);
    this.trackScrollDepth = options.trackScrollDepth ?? true;
    this.requireScrollIntent = Boolean(options.requireScrollIntent);
    this.hasUserScrollIntent = !this.requireScrollIntent;
    this.sectionDwellMs = options.sectionDwellMs ?? GUIDE_SECTION_DWELL_MS;
    this.idleTimeoutMs = options.idleTimeoutMs ?? GUIDE_IDLE_TIMEOUT_MS;
    this.anchorJumpWindowMs =
      options.anchorJumpWindowMs ?? GUIDE_ANCHOR_JUMP_WINDOW_MS;
    this.visible = options.initialVisible ?? true;
    this.focused = options.initialFocused ?? true;
    this.lastActivityMs = options.initialNowMs;
    this.lastTickMs = options.initialNowMs;
  }

  private canTrackEngagement(): boolean {
    return (
      this.visible && this.focused && !this.obscured && !this.mediaPlaying
    );
  }

  private isEngagedAt(nowMs: number): boolean {
    if (!this.canTrackEngagement()) return false;
    return nowMs - this.lastActivityMs < this.idleTimeoutMs;
  }

  private advanceActiveClock(nowMs: number): void {
    if (nowMs <= this.lastTickMs) return;

    if (this.canTrackEngagement()) {
      const idleCutoff = this.lastActivityMs + this.idleTimeoutMs;
      const effectiveEnd = Math.min(nowMs, idleCutoff);
      if (effectiveEnd > this.lastTickMs) {
        this.activeMs += effectiveEnd - this.lastTickMs;
      }
      if (nowMs >= idleCutoff) {
        // User crossed idle threshold; reset in-flight section dwell timers
        this.sectionVisibleSince.clear();
      }
    }

    this.lastTickMs = nowMs;
  }

  private restartVisibleDwellTimers(nowMs: number): void {
    for (const id of this.lastVisibleSectionIds) {
      if (!this.qualifiedInCurrentAppearance.has(id)) {
        this.sectionVisibleSince.set(id, nowMs);
      }
    }
  }

  private evaluateVisibleDwell(nowMs: number): void {
    for (const id of this.sectionIds) {
      if (
        !this.lastVisibleSectionIds.has(id) ||
        this.qualifiedInCurrentAppearance.has(id)
      ) {
        continue;
      }
      const since = this.sectionVisibleSince.get(id);
      if (since === undefined) {
        this.sectionVisibleSince.set(id, nowMs);
      } else if (nowMs - since >= this.sectionDwellMs) {
        this.sectionVisibleSince.delete(id);
        this.qualifiedInCurrentAppearance.add(id);
        this.lastQualifiedSection = id;
        if (!this.qualifiedSections.has(id)) {
          this.qualifiedSections.add(id);
          this.emit(this.eventNames.sectionViewed, { section_id: id });
        }
      }
    }
  }

  recordActivity(nowMs: number): void {
    this.advanceActiveClock(nowMs);
    if (!this.canTrackEngagement()) {
      return;
    }
    const wasIdle = nowMs - this.lastActivityMs >= this.idleTimeoutMs;
    this.lastActivityMs = nowMs;
    if (wasIdle) {
      // Restart dwell timing cleanly for currently visible sections after waking from idle
      this.restartVisibleDwellTimers(nowMs);
    }
  }

  setVisibility(visible: boolean, nowMs: number): void {
    this.advanceActiveClock(nowMs);
    if (this.visible === visible) return;
    this.visible = visible;
    this.lastBottomRatio = null;
    if (!visible) {
      this.sectionVisibleSince.clear();
      if (this.requireScrollIntent) {
        this.hasUserScrollIntent = false;
      }
    } else if (this.canTrackEngagement()) {
      this.lastActivityMs = nowMs;
      this.restartVisibleDwellTimers(nowMs);
    }
  }

  setFocus(focused: boolean, nowMs: number): void {
    this.advanceActiveClock(nowMs);
    if (this.focused === focused) return;
    this.focused = focused;
    this.lastBottomRatio = null;
    if (!focused) {
      this.sectionVisibleSince.clear();
      if (this.requireScrollIntent) {
        this.hasUserScrollIntent = false;
      }
    } else if (this.canTrackEngagement()) {
      this.lastActivityMs = nowMs;
      this.restartVisibleDwellTimers(nowMs);
    }
  }

  /**
   * Pause active reading time, section dwell, and scroll depth while the page
   * is covered by an open modal dialog (e.g. FilmModal or ProofDrawer).
   */
  setObscured(obscured: boolean, nowMs: number): void {
    this.advanceActiveClock(nowMs);
    if (this.obscured === obscured) return;
    this.obscured = obscured;
    this.lastBottomRatio = null;
    if (obscured) {
      this.sectionVisibleSince.clear();
      this.lastVisibleSectionIds = new Set();
      if (this.requireScrollIntent) {
        this.hasUserScrollIntent = false;
      }
    } else if (this.canTrackEngagement()) {
      this.lastActivityMs = nowMs;
      this.restartVisibleDwellTimers(nowMs);
    }
  }

  /**
   * Separate active video playback time from page content reading time.
   * While a tracked player is playing, page active_seconds and section dwell pause.
   */
  setMediaPlaying(playing: boolean, nowMs: number): void {
    this.advanceActiveClock(nowMs);
    if (this.mediaPlaying === playing) return;
    this.mediaPlaying = playing;
    this.lastBottomRatio = null;
    if (playing) {
      this.sectionVisibleSince.clear();
      if (this.requireScrollIntent) {
        this.hasUserScrollIntent = false;
      }
    } else if (this.canTrackEngagement()) {
      this.lastActivityMs = nowMs;
      this.restartVisibleDwellTimers(nowMs);
    }
  }

  notifyAnchorJump(nowMs: number): void {
    this.advanceActiveClock(nowMs);
    this.lastActivityMs = nowMs;
    this.anchorJumpUntilMs = nowMs + this.anchorJumpWindowMs;
    this.lastBottomRatio = null;
    if (this.requireScrollIntent) {
      this.hasUserScrollIntent = false;
    }
    if (!this.hasOrganicScroll) {
      this.initialRestingRange = null;
    }
  }

  /**
   * Record explicit user scroll intent (wheel, touchmove, scroll keys, or
   * scrollbar drag/click) so subsequent scroll events credit organic depth.
   */
  recordScrollIntent(nowMs: number): void {
    this.advanceActiveClock(nowMs);
    if (!this.canTrackEngagement()) {
      return;
    }
    const wasIdle = nowMs - this.lastActivityMs >= this.idleTimeoutMs;
    this.lastActivityMs = nowMs;
    this.hasUserScrollIntent = true;
    this.pendingAutomaticScrollReset = false;
    this.anchorJumpUntilMs = 0;
    if (wasIdle) {
      this.restartVisibleDwellTimers(nowMs);
    }
  }

  clearAnchorJump(nowMs: number): void {
    this.recordScrollIntent(nowMs);
  }

  private addBucketRange(startRatio: number, endRatio: number): void {
    if (endRatio <= startRatio) return;
    const startBucket = Math.max(
      0,
      Math.min(BUCKET_COUNT - 1, Math.floor(startRatio * BUCKET_COUNT)),
    );
    const endBucket = Math.max(
      0,
      Math.min(BUCKET_COUNT - 1, Math.ceil(endRatio * BUCKET_COUNT) - 1),
    );
    for (let b = startBucket; b <= endBucket; b += 1) {
      this.coveredBuckets.add(b);
    }
  }

  /**
   * Process a layout/viewport observation.
   * Call with `isScrollEvent: true` on scroll, or `false` on initial mount / resize / periodic tick.
   */
  observeViewport(
    measurement: ArticleViewportMeasurement,
    nowMs: number,
    options: { isScrollEvent?: boolean; userInitiated?: boolean } = {},
  ): void {
    if (measurement.isObscured !== undefined) {
      this.setObscured(measurement.isObscured, nowMs);
    }

    this.advanceActiveClock(nowMs);

    // Ignore movement while hidden, blurred, obscured by a dialog, or during
    // separate video playback; reset starting position so return never fills skipped content.
    if (!this.canTrackEngagement()) {
      this.sectionVisibleSince.clear();
      this.lastBottomRatio = null;
      this.lastScrollY = measurement.scrollY;
      if (this.requireScrollIntent) {
        this.hasUserScrollIntent = false;
      }
      if (measurement.articleHeight > 0) {
        this.lastArticleHeight = measurement.articleHeight;
      }
      if (measurement.scrollY > SHORT_PAGE_OVERFLOW_TOLERANCE_PX) {
        this.initialRestingRange = null;
      }
      return;
    }

    const isScrollEvent = Boolean(options.isScrollEvent);
    const prevScrollY = this.lastScrollY;
    const scrollDelta =
      prevScrollY === null ? 0 : Math.abs(measurement.scrollY - prevScrollY);

    // Detect non-top initial mount without user scroll intent (e.g. SPA route
    // transition temporarily inheriting the prior page's footer scrollY before
    // automatic scroll-to-top completes).
    if (
      prevScrollY === null &&
      !isScrollEvent &&
      measurement.scrollY > SHORT_PAGE_OVERFLOW_TOLERANCE_PX &&
      !this.hasUserScrollIntent
    ) {
      this.pendingAutomaticScrollReset = true;
    }
    if (
      this.pendingAutomaticScrollReset &&
      measurement.scrollY <= SHORT_PAGE_OVERFLOW_TOLERANCE_PX
    ) {
      this.pendingAutomaticScrollReset = false;
    }

    const scrollAllowed =
      options.userInitiated !== undefined
        ? Boolean(options.userInitiated)
        : this.hasUserScrollIntent && !this.pendingAutomaticScrollReset;

    if (isScrollEvent && scrollDelta > 0 && scrollAllowed) {
      this.lastActivityMs = nowMs;
    }

    const largeDiscontinuousJump =
      prevScrollY !== null &&
      scrollDelta > Math.max(measurement.viewportHeight * 1.4, 900);
    const inAnchorJump =
      nowMs < this.anchorJumpUntilMs || largeDiscontinuousJump;

    if (inAnchorJump || !scrollAllowed) {
      this.lastBottomRatio = null;
      if (inAnchorJump && !this.hasOrganicScroll) {
        this.initialRestingRange = null;
      }
    }

    // Detect dynamic layout height shifts (e.g. switching binder tabs or expanding accordions)
    if (
      this.lastArticleHeight !== null &&
      measurement.articleHeight > 0 &&
      Math.abs(measurement.articleHeight - this.lastArticleHeight) /
        Math.max(this.lastArticleHeight, 1) >
        LAYOUT_SHIFT_RESET_RATIO
    ) {
      this.lastBottomRatio = null;
    }
    if (measurement.articleHeight > 0) {
      this.lastArticleHeight = measurement.articleHeight;
    }

    this.lastScrollY = measurement.scrollY;

    // 1. Update section visibility dwell (including revisits to previously reached sections)
    const currentlyVisible = new Set<string>();
    for (const sec of measurement.visibleSections) {
      if (!this.sectionIds.includes(sec.id)) continue;
      if (sec.visiblePx >= 110 || sec.visibleRatio >= 0.35) {
        currentlyVisible.add(sec.id);
      }
    }
    this.lastVisibleSectionIds = currentlyVisible;

    // Clear dwell & current-appearance markers for sections that left the viewport
    for (const trackedId of Array.from(this.sectionVisibleSince.keys())) {
      if (!currentlyVisible.has(trackedId)) {
        this.sectionVisibleSince.delete(trackedId);
      }
    }
    for (const appearedId of Array.from(this.qualifiedInCurrentAppearance)) {
      if (!currentlyVisible.has(appearedId)) {
        this.qualifiedInCurrentAppearance.delete(appearedId);
      }
    }

    // While an automatic/programmatic scroll is actively moving the viewport
    // without user scroll intent, do not accumulate section dwell on transient
    // sections passing through view; dwell begins cleanly once the viewport settles.
    const movingWithoutUserIntent =
      isScrollEvent && scrollDelta > 0 && !scrollAllowed;

    if (!this.isEngagedAt(nowMs)) {
      this.sectionVisibleSince.clear();
    } else if (movingWithoutUserIntent) {
      // Reset in-flight dwell timers on every automatic scroll frame so
      // transient sections gliding past never accumulate 2s dwell, while
      // starting the 2s clock immediately once the viewport settles.
      this.sectionVisibleSince.clear();
      this.restartVisibleDwellTimers(nowMs);
    } else {
      this.evaluateVisibleDwell(nowMs);
    }

    // 2. Update organic scroll depth against main content (never credits skipped anchor jumps
    //    or automatic route-change / scroll-restoration movement without user scroll intent)
    if (!this.trackScrollDepth || measurement.articleHeight <= 0) {
      return;
    }

    const scrollablePage =
      measurement.articleHeight >
      measurement.viewportHeight + SHORT_PAGE_OVERFLOW_TOLERANCE_PX;

    if (!scrollablePage) {
      // Non-scrollable viewport: do not emit artificial scroll depth milestones
      return;
    }

    const visibleTopInArticle = Math.max(
      0,
      Math.min(measurement.articleHeight, -measurement.articleTop),
    );
    const visibleBottomInArticle = Math.max(
      0,
      Math.min(
        measurement.articleHeight,
        measurement.viewportHeight - measurement.articleTop,
      ),
    );

    const topRatio = visibleTopInArticle / measurement.articleHeight;
    const bottomRatio = visibleBottomInArticle / measurement.articleHeight;

    // Record initial resting viewport slice on clean top load (or once an automatic
    // scroll-to-top settles at y <= tolerance) so short scrollable pages can reach
    // 100% cleanly once the visitor intentionally scrolls down.
    if (
      (!isScrollEvent || !scrollAllowed) &&
      !this.hasOrganicScroll &&
      !inAnchorJump &&
      measurement.scrollY <= SHORT_PAGE_OVERFLOW_TOLERANCE_PX &&
      bottomRatio > topRatio
    ) {
      this.initialRestingRange = { topRatio, bottomRatio };
      return;
    }

    if (!isScrollEvent || !scrollAllowed || inAnchorJump || scrollDelta === 0) {
      return;
    }

    this.hasOrganicScroll = true;

    if (!this.seededInitialRange && this.initialRestingRange !== null) {
      this.addBucketRange(
        this.initialRestingRange.topRatio,
        this.initialRestingRange.bottomRatio,
      );
      this.seededInitialRange = true;
    }

    // Sweep buckets covered by current viewport (and continuous downward step from last organic position)
    const sweepStartRatio =
      this.lastBottomRatio !== null && bottomRatio > this.lastBottomRatio
        ? Math.min(topRatio, this.lastBottomRatio)
        : topRatio;

    this.addBucketRange(sweepStartRatio, bottomRatio);

    this.lastBottomRatio = bottomRatio;

    const reachedArticleEnd =
      measurement.articleTop + measurement.articleHeight <=
      measurement.viewportHeight + SHORT_PAGE_OVERFLOW_TOLERANCE_PX;

    const rawCoveredPercent = Math.round(
      (this.coveredBuckets.size / BUCKET_COUNT) * 100,
    );
    const effectivePercent =
      reachedArticleEnd && rawCoveredPercent >= 85 ? 100 : rawCoveredPercent;

    if (effectivePercent > this.maxPercent) {
      this.maxPercent = effectivePercent;
    }

    for (const milestone of GUIDE_SCROLL_MILESTONES) {
      if (
        this.maxPercent >= milestone &&
        !this.emittedMilestones.has(milestone)
      ) {
        this.emittedMilestones.add(milestone);
        this.emit(this.eventNames.scrollDepth, { percent: milestone });
      }
    }
  }

  /**
   * Periodic tick while user stays on page without scrolling so 2-second section dwell
   * qualifies cleanly and idle timeout pauses active reading time.
   */
  tick(nowMs: number): void {
    this.advanceActiveClock(nowMs);
    if (!this.isEngagedAt(nowMs)) {
      this.sectionVisibleSince.clear();
      return;
    }

    this.evaluateVisibleDwell(nowMs);
  }

  emitExitSummary(
    nowMs: number,
    options: { beacon?: boolean; endReason?: ReadSummaryEndReason } = {},
  ): boolean {
    if (this.summaryEmitted) return false;
    this.advanceActiveClock(nowMs);
    this.summaryEmitted = true;

    const activeSeconds = Math.max(0, Math.round(this.activeMs / 1000));
    const maxPercent = this.hasOrganicScroll ? this.maxPercent : 0;

    const summaryProps: Record<string, unknown> = {
      active_seconds: activeSeconds,
      last_section: this.lastQualifiedSection,
      max_percent: maxPercent,
    };

    if (this.includeEndReason) {
      summaryProps.end_reason =
        options.endReason ?? (options.beacon ? "pagehide" : "route_change");
    }

    this.emit(
      this.eventNames.readSummary,
      summaryProps,
      options.beacon ? { beacon: true } : undefined,
    );
    return true;
  }

  getSnapshot(nowMs: number): {
    activeSeconds: number;
    lastSection: string;
    maxPercent: number;
    qualifiedSections: string[];
    summaryEmitted: boolean;
  } {
    this.advanceActiveClock(nowMs);
    return {
      activeSeconds: Math.max(0, Math.round(this.activeMs / 1000)),
      lastSection: this.lastQualifiedSection,
      maxPercent: this.hasOrganicScroll ? this.maxPercent : 0,
      qualifiedSections: Array.from(this.qualifiedSections),
      summaryEmitted: this.summaryEmitted,
    };
  }
}

/**
 * Guides article reading tracker preserving exact `guide_*` event names and payloads.
 */
export class GuideArticleTracker extends ContentEngagementTracker {
  constructor(options: GuideArticleTrackerOptions) {
    super({
      ...options,
      eventNames: {
        sectionViewed: "guide_section_viewed",
        scrollDepth: "guide_scroll_depth",
        readSummary: "guide_read_summary",
      },
      includeEndReason: false,
      trackScrollDepth: true,
    });
  }
}

export interface SiteTelemetryContext {
  site_view_id: string;
  page_version: string;
  recipient_tag?: string;
  worksheet_id?: string;
  worksheet_version?: string;
  traffic_source_class?: string;
  source_channel?: string;
}

export interface SitePageTrackerOptions {
  sectionIds: readonly string[];
  emit: GuideEventEmitter;
  trackScrollDepth?: boolean;
  requireScrollIntent?: boolean;
  sectionDwellMs?: number;
  idleTimeoutMs?: number;
  anchorJumpWindowMs?: number;
  initialNowMs: number;
  initialVisible?: boolean;
  initialFocused?: boolean;
}

/**
 * Generate a random, nonpersistent view identifier scoped to a single
 * commercial page view. Never stored in localStorage, sessionStorage, or cookies.
 */
export function createSiteViewId(): string {
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return globalThis.crypto.randomUUID();
  }
  const randA = Math.random().toString(36).slice(2, 10);
  const randB = Math.random().toString(36).slice(2, 10);
  return `sv_${Date.now().toString(36)}_${randA}${randB}`;
}

/**
 * Commercial site event adapter built on the shared `ContentEngagementTracker`
 * reading engine. Emits `site_section_viewed`, `site_scroll_depth`, and
 * `site_read_summary` (with `end_reason`) while keeping Guides events separate.
 */
export class SitePageTracker extends ContentEngagementTracker {
  constructor(options: SitePageTrackerOptions) {
    super({
      ...options,
      eventNames: {
        sectionViewed: "site_section_viewed",
        scrollDepth: "site_scroll_depth",
        readSummary: "site_read_summary",
      },
      includeEndReason: true,
      trackScrollDepth: options.trackScrollDepth ?? true,
    });
  }
}
