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

export interface GuideArticleTrackerOptions {
  sectionIds: readonly string[];
  emit: GuideEventEmitter;
  sectionDwellMs?: number;
  idleTimeoutMs?: number;
  anchorJumpWindowMs?: number;
  initialNowMs: number;
  initialVisible?: boolean;
  initialFocused?: boolean;
}

/**
 * Pure state machine for article reading telemetry:
 * - Organic scroll depth (25/50/75/100) against article body without crediting anchor-jumped sections
 * - 2-second continuous visible + focused section dwell per stable section_id
 * - Active reading clock pausing when hidden, unfocused, or idle >= 30s
 * - Single best-effort guide_read_summary guarded against duplicate lifecycle signals
 */
export class GuideArticleTracker {
  private readonly sectionIds: readonly string[];
  private readonly emit: GuideEventEmitter;
  private readonly sectionDwellMs: number;
  private readonly idleTimeoutMs: number;
  private readonly anchorJumpWindowMs: number;

  private visible: boolean;
  private focused: boolean;
  private lastActivityMs: number;
  private lastTickMs: number;
  private activeMs = 0;

  private anchorJumpUntilMs = 0;
  private hasOrganicScroll = false;
  private lastScrollY: number | null = null;
  private lastBottomRatio: number | null = null;
  private readonly coveredBuckets = new Set<number>();
  private readonly emittedMilestones = new Set<number>();
  private maxPercent = 0;

  private readonly qualifiedSections = new Set<string>();
  private readonly sectionVisibleSince = new Map<string, number>();
  private lastQualifiedSection = "none";
  private lastVisibleSectionIds = new Set<string>();

  private summaryEmitted = false;

  constructor(options: GuideArticleTrackerOptions) {
    this.sectionIds = options.sectionIds;
    this.emit = options.emit;
    this.sectionDwellMs = options.sectionDwellMs ?? GUIDE_SECTION_DWELL_MS;
    this.idleTimeoutMs = options.idleTimeoutMs ?? GUIDE_IDLE_TIMEOUT_MS;
    this.anchorJumpWindowMs =
      options.anchorJumpWindowMs ?? GUIDE_ANCHOR_JUMP_WINDOW_MS;
    this.visible = options.initialVisible ?? true;
    this.focused = options.initialFocused ?? true;
    this.lastActivityMs = options.initialNowMs;
    this.lastTickMs = options.initialNowMs;
  }

  private isEngagedAt(nowMs: number): boolean {
    if (!this.visible || !this.focused) return false;
    return nowMs - this.lastActivityMs < this.idleTimeoutMs;
  }

  private advanceActiveClock(nowMs: number): void {
    if (nowMs <= this.lastTickMs) return;

    if (this.visible && this.focused) {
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

  recordActivity(nowMs: number): void {
    this.advanceActiveClock(nowMs);
    const wasIdle = nowMs - this.lastActivityMs >= this.idleTimeoutMs;
    this.lastActivityMs = nowMs;
    if (wasIdle && this.visible && this.focused) {
      // Restart dwell timing cleanly for currently visible sections after waking from idle
      for (const id of this.lastVisibleSectionIds) {
        if (!this.qualifiedSections.has(id)) {
          this.sectionVisibleSince.set(id, nowMs);
        }
      }
    }
  }

  setVisibility(visible: boolean, nowMs: number): void {
    this.advanceActiveClock(nowMs);
    this.visible = visible;
    if (!visible) {
      this.sectionVisibleSince.clear();
    } else if (this.focused) {
      this.lastActivityMs = nowMs;
      for (const id of this.lastVisibleSectionIds) {
        if (!this.qualifiedSections.has(id)) {
          this.sectionVisibleSince.set(id, nowMs);
        }
      }
    }
  }

  setFocus(focused: boolean, nowMs: number): void {
    this.advanceActiveClock(nowMs);
    this.focused = focused;
    if (!focused) {
      this.sectionVisibleSince.clear();
    } else if (this.visible) {
      this.lastActivityMs = nowMs;
      for (const id of this.lastVisibleSectionIds) {
        if (!this.qualifiedSections.has(id)) {
          this.sectionVisibleSince.set(id, nowMs);
        }
      }
    }
  }

  notifyAnchorJump(nowMs: number): void {
    this.advanceActiveClock(nowMs);
    this.lastActivityMs = nowMs;
    this.anchorJumpUntilMs = nowMs + this.anchorJumpWindowMs;
    this.lastBottomRatio = null;
  }

  clearAnchorJump(nowMs: number): void {
    this.advanceActiveClock(nowMs);
    this.lastActivityMs = nowMs;
    this.anchorJumpUntilMs = 0;
  }

  /**
   * Process a layout/viewport observation.
   * Call with `isScrollEvent: true` on scroll, or `false` on initial mount / periodic tick.
   */
  observeViewport(
    measurement: ArticleViewportMeasurement,
    nowMs: number,
    options: { isScrollEvent?: boolean } = {},
  ): void {
    this.advanceActiveClock(nowMs);

    const isScrollEvent = Boolean(options.isScrollEvent);
    const prevScrollY = this.lastScrollY;
    const scrollDelta =
      prevScrollY === null ? 0 : Math.abs(measurement.scrollY - prevScrollY);

    if (isScrollEvent && scrollDelta > 0) {
      this.lastActivityMs = nowMs;
    }

    const largeDiscontinuousJump =
      prevScrollY !== null &&
      scrollDelta > Math.max(measurement.viewportHeight * 1.4, 900);
    const inAnchorJump =
      nowMs < this.anchorJumpUntilMs || largeDiscontinuousJump;

    if (inAnchorJump) {
      this.lastBottomRatio = null;
    }

    this.lastScrollY = measurement.scrollY;

    // 1. Update section visibility dwell
    const currentlyVisible = new Set<string>();
    for (const sec of measurement.visibleSections) {
      if (!this.sectionIds.includes(sec.id)) continue;
      if (sec.visiblePx >= 110 || sec.visibleRatio >= 0.35) {
        currentlyVisible.add(sec.id);
      }
    }
    this.lastVisibleSectionIds = currentlyVisible;

    if (!this.isEngagedAt(nowMs)) {
      this.sectionVisibleSince.clear();
    } else {
      // Clear dwell for sections that scrolled out of view
      for (const trackedId of Array.from(this.sectionVisibleSince.keys())) {
        if (!currentlyVisible.has(trackedId)) {
          this.sectionVisibleSince.delete(trackedId);
        }
      }

      // Start or evaluate continuous 2-second dwell for visible sections
      for (const id of this.sectionIds) {
        if (!currentlyVisible.has(id) || this.qualifiedSections.has(id)) {
          continue;
        }
        const since = this.sectionVisibleSince.get(id);
        if (since === undefined) {
          this.sectionVisibleSince.set(id, nowMs);
        } else if (nowMs - since >= this.sectionDwellMs) {
          this.qualifiedSections.add(id);
          this.sectionVisibleSince.delete(id);
          this.lastQualifiedSection = id;
          this.emit("guide_section_viewed", { section_id: id });
        }
      }
    }

    // 2. Update organic scroll depth against article body (never credits skipped anchor jumps)
    if (
      !isScrollEvent ||
      inAnchorJump ||
      scrollDelta === 0 ||
      measurement.articleHeight <= 0
    ) {
      return;
    }

    this.hasOrganicScroll = true;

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

    // Sweep buckets covered by current viewport (and continuous downward step from last organic position)
    const sweepStartRatio =
      this.lastBottomRatio !== null && bottomRatio > this.lastBottomRatio
        ? Math.min(topRatio, this.lastBottomRatio)
        : topRatio;

    const startBucket = Math.max(
      0,
      Math.min(BUCKET_COUNT - 1, Math.floor(sweepStartRatio * BUCKET_COUNT)),
    );
    const endBucket = Math.max(
      0,
      Math.min(
        BUCKET_COUNT - 1,
        Math.ceil(bottomRatio * BUCKET_COUNT) - 1,
      ),
    );

    if (bottomRatio > topRatio) {
      for (let b = startBucket; b <= endBucket; b += 1) {
        this.coveredBuckets.add(b);
      }
    }

    this.lastBottomRatio = bottomRatio;

    const reachedArticleEnd =
      measurement.articleTop + measurement.articleHeight <=
      measurement.viewportHeight + 24;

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
        this.emit("guide_scroll_depth", { percent: milestone });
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

    for (const id of this.sectionIds) {
      if (
        !this.lastVisibleSectionIds.has(id) ||
        this.qualifiedSections.has(id)
      ) {
        continue;
      }
      const since = this.sectionVisibleSince.get(id);
      if (since !== undefined && nowMs - since >= this.sectionDwellMs) {
        this.qualifiedSections.add(id);
        this.sectionVisibleSince.delete(id);
        this.lastQualifiedSection = id;
        this.emit("guide_section_viewed", { section_id: id });
      }
    }
  }

  emitExitSummary(
    nowMs: number,
    options: { beacon?: boolean } = {},
  ): boolean {
    if (this.summaryEmitted) return false;
    this.advanceActiveClock(nowMs);
    this.summaryEmitted = true;

    const activeSeconds = Math.max(0, Math.round(this.activeMs / 1000));
    const maxPercent = this.hasOrganicScroll ? this.maxPercent : 0;

    this.emit(
      "guide_read_summary",
      {
        active_seconds: activeSeconds,
        last_section: this.lastQualifiedSection,
        max_percent: maxPercent,
      },
      options,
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
