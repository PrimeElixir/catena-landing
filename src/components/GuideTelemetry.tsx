"use client";

import Link from "next/link";
import { useEffect, type ComponentProps } from "react";
import {
  createGuideViewId,
  GuideArticleTracker,
  normalizeGuideSource,
  type ArticleViewportMeasurement,
  type GuideTrackingMetadata,
} from "@/lib/guide-telemetry";
import {
  clearGuideContext,
  getAttribution,
  initSitePostHog,
  setGuideContext,
  trackSiteEvent,
} from "@/lib/posthog";
import {
  handleSamePageAnchorClick,
  hasOpenModalDialog,
  isSamePageAnchorTarget,
  isScrollbarPointerEvent,
  isUserScrollKeyEvent,
} from "@/lib/site-telemetry";

function resolveCurrentGuideSource() {
  return normalizeGuideSource({
    attribution: getAttribution(),
    referrer: typeof document !== "undefined" ? document.referrer : "",
    currentHostname:
      typeof window !== "undefined" ? window.location.hostname : "",
  });
}

function measureArticleViewport(
  sectionIds: readonly string[],
): ArticleViewportMeasurement {
  const viewportHeight = window.innerHeight || 0;
  const header = document.getElementById("site-header");
  const headerHeight = header ? header.getBoundingClientRect().height : 72;
  const readingTop = Math.min(headerHeight, viewportHeight);

  const articleEl =
    (document.querySelector("[data-guide-article-body]") as HTMLElement | null) ??
    (document.querySelector("article.guide-prose") as HTMLElement | null);

  const articleRect = articleEl?.getBoundingClientRect();
  const articleTop = articleRect ? articleRect.top : 0;
  const articleHeight = articleRect ? articleRect.height : 0;

  const isObscured = hasOpenModalDialog();
  if (isObscured) {
    return {
      scrollY: window.scrollY,
      viewportHeight,
      articleTop,
      articleHeight,
      isObscured: true,
      visibleSections: [],
    };
  }

  const visibleSections: Array<{
    id: string;
    visiblePx: number;
    visibleRatio: number;
  }> = [];

  for (const id of sectionIds) {
    const el =
      (document.querySelector(
        `[data-guide-section="${id}"]`,
      ) as HTMLElement | null) ?? document.getElementById(id);
    if (!el) continue;

    const rect = el.getBoundingClientRect();
    if (rect.height <= 0) continue;

    const overlapTop = Math.max(rect.top, readingTop);
    const overlapBottom = Math.min(rect.bottom, viewportHeight);
    const visiblePx = Math.max(0, overlapBottom - overlapTop);
    if (visiblePx > 0) {
      visibleSections.push({
        id,
        visiblePx,
        visibleRatio: visiblePx / rect.height,
      });
    }
  }

  return {
    scrollY: window.scrollY,
    viewportHeight,
    articleTop,
    articleHeight,
    isObscured: false,
    visibleSections,
  };
}

/**
 * Shared telemetry controller for the Pre-Litigation Guides index page.
 * Sets guide index context on mount, enriches the single `page_viewed` event
 * with `guide_source`, handles bfcache back/forward navigation, and clears
 * guide context cleanly on route exit.
 */
export function GuideIndexTelemetry({
  version = "v1",
  routeTag = "guides",
}: {
  version?: string;
  routeTag?: string;
}) {
  useEffect(() => {
    let activeViewId = "";

    const startView = () => {
      activeViewId = createGuideViewId();
      setGuideContext({
        guide_surface: "index",
        guide_id: "index",
        guide_version: version,
        guide_view_id: activeViewId,
      });
      initSitePostHog(
        routeTag,
        { guide_source: resolveCurrentGuideSource() },
        { preserveGuideContext: true },
      );
    };

    startView();

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        startView();
      }
    };

    window.addEventListener("pageshow", handlePageShow);

    return () => {
      window.removeEventListener("pageshow", handlePageShow);
      clearGuideContext(activeViewId);
    };
  }, [routeTag, version]);

  return null;
}

/**
 * Shared telemetry controller for any Pre-Litigation Guide article page.
 * Inherits slug, version, routeTag, and stable section IDs directly from guide metadata
 * so future guides receive full measurement automatically.
 */
export function GuideArticleTelemetry({
  guide,
}: {
  guide: GuideTrackingMetadata;
}) {
  useEffect(() => {
    const sectionIds = guide.sections.map((section) => section.id);
    const routeTag = guide.routeTag ?? `guide-${guide.slug}`;
    const mountedPathname = window.location.pathname;

    let activeViewId = "";
    let tracker: GuideArticleTracker | null = null;
    let rafId: number | null = null;
    let mutationObserver: MutationObserver | null = null;

    const startView = () => {
      activeViewId = createGuideViewId();
      setGuideContext({
        guide_surface: "article",
        guide_id: guide.slug,
        guide_version: guide.version,
        guide_view_id: activeViewId,
      });

      initSitePostHog(
        routeTag,
        { guide_source: resolveCurrentGuideSource() },
        { preserveGuideContext: true },
      );

      const now = Date.now();
      tracker = new GuideArticleTracker({
        sectionIds,
        emit: (eventName, props = {}, options) => {
          trackSiteEvent(eventName, props, options);
        },
        requireScrollIntent: true,
        initialNowMs: now,
        initialVisible: document.visibilityState === "visible",
        initialFocused:
          typeof document.hasFocus === "function" ? document.hasFocus() : true,
      });

      if (window.location.hash && window.location.hash.length > 1) {
        tracker.notifyAnchorJump(now);
      }

      tracker.observeViewport(measureArticleViewport(sectionIds), now, {
        isScrollEvent: false,
      });
    };

    startView();

    const observeOnScroll = () => {
      rafId = null;
      if (!tracker) return;
      tracker.observeViewport(measureArticleViewport(sectionIds), Date.now(), {
        isScrollEvent: true,
      });
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(observeOnScroll);
    };

    const handleResize = () => {
      if (!tracker) return;
      tracker.observeViewport(measureArticleViewport(sectionIds), Date.now(), {
        isScrollEvent: false,
      });
    };

    const handleManualScrollIntent = () => {
      tracker?.recordScrollIntent(Date.now());
    };

    const handleActivity = () => {
      tracker?.recordActivity(Date.now());
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const now = Date.now();
      if (isUserScrollKeyEvent(event)) {
        tracker?.recordScrollIntent(now);
      } else {
        tracker?.recordActivity(now);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const now = Date.now();
      if (isScrollbarPointerEvent(event)) {
        tracker?.recordScrollIntent(now);
      } else {
        tracker?.recordActivity(now);
      }
    };

    const handleVisibilityChange = () => {
      tracker?.setVisibility(
        document.visibilityState === "visible",
        Date.now(),
      );
    };

    const handleFocus = () => {
      tracker?.setFocus(true, Date.now());
    };

    const handleBlur = () => {
      tracker?.setFocus(false, Date.now());
    };

    const handleHashChange = () => {
      tracker?.notifyAnchorJump(Date.now());
    };

    const handleDocumentClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (isSamePageAnchorTarget(target)) {
        tracker?.notifyAnchorJump(Date.now());
      }
      tracker?.recordActivity(Date.now());
    };

    const handlePopState = (event: PopStateEvent) => {
      if (!event.state && window.location.pathname !== mountedPathname) {
        tracker?.emitExitSummary(Date.now(), { beacon: true });
        window.location.reload();
      }
    };

    const handlePageHide = () => {
      tracker?.emitExitSummary(Date.now(), { beacon: true });
    };

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        startView();
      }
    };

    if (document.body && typeof MutationObserver !== "undefined") {
      mutationObserver = new MutationObserver(() => {
        if (!tracker) return;
        const now = Date.now();
        tracker.setObscured(hasOpenModalDialog(), now);
        tracker.observeViewport(measureArticleViewport(sectionIds), now, {
          isScrollEvent: false,
        });
      });
      mutationObserver.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["aria-modal", "hidden", "aria-hidden", "style", "class"],
      });
    }

    const intervalId = window.setInterval(() => {
      if (!tracker) return;
      tracker.observeViewport(measureArticleViewport(sectionIds), Date.now(), {
        isScrollEvent: false,
      });
      tracker.tick(Date.now());
    }, 500);

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("wheel", handleManualScrollIntent, {
      passive: true,
    });
    window.addEventListener("touchmove", handleManualScrollIntent, {
      passive: true,
    });
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("focus", handleFocus);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("hashchange", handleHashChange);
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("click", handleSamePageAnchorClick);
    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("pageshow", handlePageShow);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("click", handleDocumentClick, true);
    document.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });
    document.addEventListener("keydown", handleKeyDown, { passive: true });
    document.addEventListener("touchstart", handleActivity, { passive: true });

    return () => {
      window.clearInterval(intervalId);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      mutationObserver?.disconnect();
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("wheel", handleManualScrollIntent);
      window.removeEventListener("touchmove", handleManualScrollIntent);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("hashchange", handleHashChange);
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("click", handleSamePageAnchorClick);
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("pageshow", handlePageShow);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("click", handleDocumentClick, true);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("touchstart", handleActivity);

      // Client-side navigation exit summary before clearing guide context
      tracker?.emitExitSummary(Date.now());
      clearGuideContext(activeViewId);
    };
  }, [guide]);

  return null;
}

interface GuideSampleLinkProps extends ComponentProps<typeof Link> {
  placement: string;
}

/**
 * Shared link component for deliberate clicks from Guides into the interactive sample.
 * Emits `guide_sample_clicked` with `placement` and active guide context.
 */
export function GuideSampleLink({
  placement,
  onClick,
  ...props
}: GuideSampleLinkProps) {
  return (
    <Link
      {...props}
      data-guide-sample-placement={placement}
      onClick={(event) => {
        trackSiteEvent("guide_sample_clicked", { placement });
        onClick?.(event);
      }}
    />
  );
}
