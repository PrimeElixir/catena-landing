"use client";

import Link from "next/link";
import { useEffect, type ComponentProps } from "react";
import { initSitePostHog, trackSiteEvent } from "@/lib/posthog";

export function RouteTelemetry({ route }: { route: string }) {
  useEffect(() => {
    initSitePostHog(route);

    const hash = window.location.hash;
    if (!hash || hash.length < 2) return;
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
        window.scrollTo({ top: targetY, behavior: "auto" });
      }
    };

    const raf1 = window.requestAnimationFrame(() => {
      alignAnchor();
    });
    const timer = window.setTimeout(alignAnchor, 180);
    return () => {
      window.cancelAnimationFrame(raf1);
      window.clearTimeout(timer);
    };
  }, [route]);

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
