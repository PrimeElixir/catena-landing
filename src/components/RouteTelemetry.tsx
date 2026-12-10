"use client";

import Link from "next/link";
import { useEffect, type ComponentProps } from "react";
import { initSitePostHog, trackSiteEvent } from "@/lib/posthog";

export function RouteTelemetry({ route }: { route: string }) {
  useEffect(() => {
    initSitePostHog(route);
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
