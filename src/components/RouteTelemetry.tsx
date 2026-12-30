"use client";

import Link from "next/link";
import { useEffect, type ComponentProps } from "react";
import { getCommercialRouteMetadata } from "@/data/commercial-telemetry";
import {
  createSiteViewId,
  SitePageTracker,
} from "@/lib/guide-telemetry";
import {
  clearSiteContext,
  initSitePostHog,
  readUrlRecipientTag,
  setSiteContext,
  trackSiteEvent,
} from "@/lib/posthog";
import {
  handleSamePageAnchorClick,
  hasOpenModalDialog,
  isSamePageAnchorTarget,
  isScrollbarPointerEvent,
  isUserScrollKeyEvent,
  measureCommercialViewport,
} from "@/lib/site-telemetry";
import { classifyWorksheetSource } from "@/lib/worksheet-telemetry";

function isSeparatePlaybackActive(): boolean {
  const players = document.querySelectorAll(
    'video[data-playback-separate="true"]',
  );
  for (const node of players) {
    if (
      node instanceof HTMLVideoElement &&
      node.isConnected &&
      !node.paused &&
      !node.ended &&
      node.readyState > 0
    ) {
      return true;
    }
  }
  return false;
}

export function RouteTelemetry({
  route,
  worksheetMeta,
}: {
  route: string;
  worksheetMeta?: {
    worksheetId: string;
    worksheetVersion: string;
  };
}) {
  const worksheetId = worksheetMeta?.worksheetId;
  const worksheetVersion = worksheetMeta?.worksheetVersion;

  useEffect(() => {
    const metadata = getCommercialRouteMetadata(route);
    const shouldTrackEngagement = Boolean(metadata?.trackEngagement);
    const sectionIds = metadata ? metadata.sections.map((s) => s.id) : [];
    const mountedPathname = window.location.pathname;

    let activeViewId = "";
    let tracker: SitePageTracker | null = null;
    let rafId: number | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let mutationObserver: MutationObserver | null = null;
    let anchorRaf1: number | null = null;
    let anchorTimer: number | null = null;

    const syncOverlayAndMediaState = (nowMs: number) => {
      if (!tracker) return;
      tracker.setObscured(hasOpenModalDialog(), nowMs);
      if (metadata?.playbackSeparated) {
        tracker.setMediaPlaying(isSeparatePlaybackActive(), nowMs);
      }
    };

    const startView = () => {
      if (shouldTrackEngagement && metadata) {
        activeViewId = createSiteViewId();
        const recipientTag =
          metadata.surface === "demo" ? readUrlRecipientTag() : undefined;
        const worksheetSource =
          worksheetId && worksheetVersion
            ? classifyWorksheetSource({
                search: window.location.search,
                referrer: document.referrer,
                currentHost: window.location.hostname,
              })
            : null;
        const worksheetProps =
          worksheetId && worksheetVersion && worksheetSource
            ? {
                worksheet_id: worksheetId,
                worksheet_version: worksheetVersion,
                traffic_source_class: worksheetSource.traffic_source_class,
                source_channel: worksheetSource.source_channel,
              }
            : {};

        setSiteContext({
          site_view_id: activeViewId,
          page_version: metadata.pageVersion,
          ...(recipientTag ? { recipient_tag: recipientTag } : {}),
          ...worksheetProps,
        });
        initSitePostHog(
          route,
          {
            ...(recipientTag ? { recipient_tag: recipientTag } : {}),
            ...worksheetProps,
          },
          {
            preserveSiteContext: true,
            ...(recipientTag ? { recipientTag } : {}),
          },
        );

        const now = Date.now();
        tracker = new SitePageTracker({
          sectionIds,
          emit: (eventName, props = {}, options) => {
            trackSiteEvent(eventName, props, options);
          },
          trackScrollDepth: metadata.trackScrollDepth,
          requireScrollIntent: true,
          initialNowMs: now,
          initialVisible: document.visibilityState === "visible",
          initialFocused:
            typeof document.hasFocus === "function" ? document.hasFocus() : true,
        });

        if (window.location.hash && window.location.hash.length > 1) {
          tracker.notifyAnchorJump(now);
        }

        syncOverlayAndMediaState(now);

        tracker.observeViewport(measureCommercialViewport(sectionIds), now, {
          isScrollEvent: false,
        });
      } else {
        initSitePostHog(route);
      }
    };

    startView();

    const hash = window.location.hash;
    if (hash && hash.length >= 2) {
      const id = decodeURIComponent(hash.slice(1));
      const alignAnchor = () => {
        const target = document.getElementById(id);
        if (!target) return;
        const header = document.getElementById("site-header");
        const headerHeight = header ? header.getBoundingClientRect().height : 72;
        const card = target.closest(".subpage-terms-card") as HTMLElement | null;
        const anchorEl = card ?? target;
        const rect = anchorEl.getBoundingClientRect();
        if (rect.top < headerHeight + 12) {
          const targetY = Math.max(
            0,
            rect.top + window.scrollY - headerHeight - 18,
          );
          tracker?.notifyAnchorJump(Date.now());
          window.scrollTo({ top: targetY, behavior: "auto" });
        }
      };

      anchorRaf1 = window.requestAnimationFrame(() => {
        alignAnchor();
      });
      anchorTimer = window.setTimeout(alignAnchor, 180);
    }

    if (!shouldTrackEngagement) {
      return () => {
        if (anchorRaf1 !== null) window.cancelAnimationFrame(anchorRaf1);
        if (anchorTimer !== null) window.clearTimeout(anchorTimer);
      };
    }

    const observeOnScroll = () => {
      rafId = null;
      if (!tracker) return;
      const now = Date.now();
      syncOverlayAndMediaState(now);
      tracker.observeViewport(measureCommercialViewport(sectionIds), now, {
        isScrollEvent: true,
      });
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(observeOnScroll);
    };

    const handleLayoutMeasure = () => {
      if (!tracker) return;
      const now = Date.now();
      syncOverlayAndMediaState(now);
      tracker.observeViewport(measureCommercialViewport(sectionIds), now, {
        isScrollEvent: false,
      });
    };

    const handleManualScrollIntent = () => {
      const now = Date.now();
      syncOverlayAndMediaState(now);
      tracker?.recordScrollIntent(now);
    };

    const handleActivity = () => {
      const now = Date.now();
      syncOverlayAndMediaState(now);
      tracker?.recordActivity(now);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const now = Date.now();
      syncOverlayAndMediaState(now);
      if (isUserScrollKeyEvent(event)) {
        tracker?.recordScrollIntent(now);
      } else {
        tracker?.recordActivity(now);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const now = Date.now();
      syncOverlayAndMediaState(now);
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

    const handleAnchorJump = () => {
      tracker?.notifyAnchorJump(Date.now());
    };

    const handleDocumentClick = (event: MouseEvent) => {
      const now = Date.now();
      const target = event.target as HTMLElement | null;
      if (
        isSamePageAnchorTarget(target) ||
        Boolean(target?.closest?.(".rtd-jump-btn, .rtd-return-btn"))
      ) {
        tracker?.notifyAnchorJump(now);
      }
      syncOverlayAndMediaState(now);
      tracker?.recordActivity(now);
    };

    const handleMediaPlaybackChange = (event: Event) => {
      if (!metadata?.playbackSeparated) return;
      const target = event.target;
      if (
        !(target instanceof HTMLVideoElement) ||
        target.dataset.playbackSeparate !== "true"
      ) {
        return;
      }
      const playing =
        (event.type === "play" || event.type === "playing") &&
        target.isConnected &&
        !target.paused &&
        !target.ended;
      tracker?.setMediaPlaying(
        playing || isSeparatePlaybackActive(),
        Date.now(),
      );
    };

    const handlePopState = (event: PopStateEvent) => {
      // Defense-in-depth fallback if a manual/external null-state hash entry
      // causes Next.js App Router onPopState to skip traversal across routes.
      if (!event.state && window.location.pathname !== mountedPathname) {
        tracker?.emitExitSummary(Date.now(), {
          beacon: true,
          endReason: "route_change",
        });
        window.location.reload();
      }
    };

    const handlePageHide = () => {
      tracker?.emitExitSummary(Date.now(), {
        beacon: true,
        endReason: "pagehide",
      });
    };

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        startView();
      }
    };

    const mainEl =
      (document.querySelector("[data-site-main]") as HTMLElement | null) ??
      (document.getElementById("main-content") as HTMLElement | null) ??
      (document.querySelector("main") as HTMLElement | null);

    if (mainEl && typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        handleLayoutMeasure();
      });
      resizeObserver.observe(mainEl);
    }

    if (document.body && typeof MutationObserver !== "undefined") {
      mutationObserver = new MutationObserver(() => {
        const now = Date.now();
        syncOverlayAndMediaState(now);
        tracker?.observeViewport(measureCommercialViewport(sectionIds), now, {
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
      const now = Date.now();
      syncOverlayAndMediaState(now);
      tracker.observeViewport(measureCommercialViewport(sectionIds), now, {
        isScrollEvent: false,
      });
      tracker.tick(now);
    }, 500);

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("wheel", handleManualScrollIntent, {
      passive: true,
    });
    window.addEventListener("touchmove", handleManualScrollIntent, {
      passive: true,
    });
    window.addEventListener("resize", handleLayoutMeasure, { passive: true });
    window.addEventListener("focus", handleFocus);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("hashchange", handleAnchorJump);
    window.addEventListener("catena:open-interim-draft", handleAnchorJump);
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

    if (metadata?.playbackSeparated) {
      document.addEventListener("play", handleMediaPlaybackChange, true);
      document.addEventListener("playing", handleMediaPlaybackChange, true);
      document.addEventListener("pause", handleMediaPlaybackChange, true);
      document.addEventListener("ended", handleMediaPlaybackChange, true);
    }

    return () => {
      if (anchorRaf1 !== null) window.cancelAnimationFrame(anchorRaf1);
      if (anchorTimer !== null) window.clearTimeout(anchorTimer);
      window.clearInterval(intervalId);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("wheel", handleManualScrollIntent);
      window.removeEventListener("touchmove", handleManualScrollIntent);
      window.removeEventListener("resize", handleLayoutMeasure);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("hashchange", handleAnchorJump);
      window.removeEventListener("catena:open-interim-draft", handleAnchorJump);
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("click", handleSamePageAnchorClick);
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("pageshow", handlePageShow);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("click", handleDocumentClick, true);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("touchstart", handleActivity);

      if (metadata?.playbackSeparated) {
        document.removeEventListener("play", handleMediaPlaybackChange, true);
        document.removeEventListener("playing", handleMediaPlaybackChange, true);
        document.removeEventListener("pause", handleMediaPlaybackChange, true);
        document.removeEventListener("ended", handleMediaPlaybackChange, true);
      }

      // Client-side navigation exit summary before clearing commercial site context
      tracker?.emitExitSummary(Date.now(), { endReason: "route_change" });
      clearSiteContext(activeViewId);
    };
  }, [route, worksheetId, worksheetVersion]);

  return null;
}

interface TrackedLinkProps extends ComponentProps<typeof Link> {
  ctaName: string;
  eventName?: string;
}

export function TrackedLink({
  ctaName,
  eventName = "walkthrough_cta_clicked",
  onClick,
  ...props
}: TrackedLinkProps) {
  return (
    <Link
      {...props}
      data-cta={ctaName}
      onClick={(event) => {
        trackSiteEvent(eventName, { cta: ctaName });
        onClick?.(event);
      }}
    />
  );
}
