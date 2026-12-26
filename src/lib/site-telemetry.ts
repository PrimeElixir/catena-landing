import type { ArticleViewportMeasurement } from "@/lib/guide-telemetry";

export function isElementHiddenFromView(el: HTMLElement): boolean {
  if (el.hidden) return true;
  if (el.getAttribute("aria-hidden") === "true") return true;
  if (el.closest("[hidden], [aria-hidden='true']")) return true;

  if (
    typeof window !== "undefined" &&
    typeof window.getComputedStyle === "function"
  ) {
    const style = window.getComputedStyle(el);
    if (
      style.display === "none" ||
      style.visibility === "hidden" ||
      style.visibility === "collapse" ||
      Number(style.opacity) === 0
    ) {
      return true;
    }
  }

  return false;
}

export function hasOpenModalDialog(): boolean {
  if (typeof document === "undefined") return false;
  const dialogs = document.querySelectorAll('[aria-modal="true"]');
  for (const node of dialogs) {
    if (node instanceof HTMLElement && !isElementHiddenFromView(node)) {
      const rect = node.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Measure main commercial content bounds and currently visible, unhidden
 * `[data-site-section]` containers below the sticky header.
 * Excludes hidden panels, sticky nav overlap, and background content obscured
 * by open modal dialogs.
 */
export function measureCommercialViewport(
  sectionIds: readonly string[],
): ArticleViewportMeasurement {
  const viewportHeight = window.innerHeight || 0;
  const header = document.getElementById("site-header");
  let readingTop = 0;

  if (header && !isElementHiddenFromView(header)) {
    const headerRect = header.getBoundingClientRect();
    if (headerRect.height > 0 && headerRect.bottom > 0) {
      readingTop = Math.min(headerRect.bottom, viewportHeight);
    }
  }

  const mainEl =
    (document.querySelector("[data-site-main]") as HTMLElement | null) ??
    (document.getElementById("main-content") as HTMLElement | null) ??
    (document.querySelector("main") as HTMLElement | null);

  const mainRect = mainEl?.getBoundingClientRect();
  const articleTop = mainRect ? mainRect.top : 0;
  const articleHeight = mainRect ? mainRect.height : 0;

  // When a full-screen modal (e.g. FilmModal or ProofDrawer) is open, do not
  // credit background page sections as actively read.
  if (hasOpenModalDialog()) {
    return {
      scrollY: window.scrollY,
      viewportHeight,
      articleTop,
      articleHeight,
      visibleSections: [],
    };
  }

  const visibleSections: Array<{
    id: string;
    visiblePx: number;
    visibleRatio: number;
  }> = [];

  for (const id of sectionIds) {
    const el = document.querySelector(
      `[data-site-section="${id}"]`,
    ) as HTMLElement | null;
    if (!el || isElementHiddenFromView(el)) continue;

    // Exclude anything inside sticky navigation chrome
    if (el.closest("#site-header, nav[aria-label='Primary navigation']")) {
      continue;
    }

    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) continue;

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
    visibleSections,
  };
}
