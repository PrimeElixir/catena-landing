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
 * Scroll cleanly to an in-page anchor target below the sticky site header.
 */
export function scrollToAnchorTarget(
  targetId: string,
  options: { smooth?: boolean } = {},
): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }
  const target = document.getElementById(targetId);
  if (!target) return false;

  const header = document.getElementById("site-header");
  const headerHeight =
    header && !isElementHiddenFromView(header)
      ? header.getBoundingClientRect().height
      : 0;
  const card = target.closest(".subpage-terms-card") as HTMLElement | null;
  const anchorEl = card ?? target;
  const rect = anchorEl.getBoundingClientRect();
  const targetY = Math.max(
    0,
    rect.top + window.scrollY - (headerHeight > 0 ? headerHeight + 18 : 0),
  );

  const reducedMotion = Boolean(
    window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  window.scrollTo({
    top: targetY,
    behavior: options.smooth && !reducedMotion ? "smooth" : "auto",
  });
  return true;
}

const NATIVELY_FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, iframe, [contenteditable]:not([contenteditable="false"])';

const EDITABLE_TARGET_SELECTOR =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

const SPACE_INTERACTIVE_SELECTOR =
  'a[href], button, summary, [role="button"], [role="link"], [role="tab"], [role="checkbox"], [role="radio"], [role="switch"]';

const ARROW_WIDGET_SELECTOR =
  '[role="tablist"], [role="tab"], [role="menu"], [role="listbox"]';

const USER_SCROLL_KEYS = new Set([
  "ArrowDown",
  "ArrowUp",
  "PageDown",
  "PageUp",
  "Home",
  "End",
  " ",
  "Spacebar",
]);

/**
 * Detect whether a DOM target belongs to a same-page `#anchor` link.
 */
export function isSamePageAnchorTarget(target: HTMLElement | null): boolean {
  const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!anchor) return false;
  const rawHref = anchor.getAttribute("href") ?? "";
  if (rawHref.startsWith("#") && rawHref.length > 1) return true;
  if (typeof window === "undefined") return false;
  try {
    const resolved = new URL(anchor.href, window.location.href);
    return (
      resolved.origin === window.location.origin &&
      resolved.pathname === window.location.pathname &&
      resolved.search === window.location.search &&
      resolved.hash.length > 1
    );
  } catch {
    return false;
  }
}

/**
 * Return true only for unmodified keyboard inputs that intentionally scroll the
 * viewport (PageDown/PageUp, ArrowDown/ArrowUp, Space outside controls/inputs,
 * Home/End outside inputs/tablists).
 */
export function isUserScrollKeyEvent(
  event: Pick<
    KeyboardEvent,
    "key" | "code" | "defaultPrevented" | "ctrlKey" | "metaKey" | "altKey" | "target"
  >,
): boolean {
  if (
    event.defaultPrevented ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey
  ) {
    return false;
  }

  const isSpace =
    event.key === " " || event.key === "Spacebar" || event.code === "Space";
  if (!isSpace && !USER_SCROLL_KEYS.has(event.key)) {
    return false;
  }

  const target = event.target as HTMLElement | null;
  if (target && typeof target.closest === "function") {
    if (target.closest(EDITABLE_TARGET_SELECTOR)) {
      return false;
    }
    if (isSpace && target.closest(SPACE_INTERACTIVE_SELECTOR)) {
      return false;
    }
    if (!isSpace && event.key !== "PageDown" && event.key !== "PageUp") {
      if (target.closest(ARROW_WIDGET_SELECTOR)) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Return true when a pointerdown/mousedown targets the viewport scrollbar or
 * initiates middle-click autoscroll, without triggering on normal page clicks.
 */
export function isScrollbarPointerEvent(
  event: Pick<PointerEvent, "button" | "clientX" | "target">,
): boolean {
  if (event.button === 1) {
    return true;
  }
  if (event.button !== 0 || typeof document === "undefined") {
    return false;
  }
  const docEl = document.documentElement;
  if (!docEl || event.target !== docEl) {
    return false;
  }
  const viewportWidth =
    typeof window !== "undefined" ? window.innerWidth : docEl.clientWidth;
  return (
    event.clientX >= docEl.clientWidth ||
    event.clientX <= 0 ||
    (viewportWidth > 0 && viewportWidth - event.clientX <= 20)
  );
}

/**
 * Transfer keyboard focus to an in-page anchor target without overriding scroll
 * offsets (`preventScroll: true`). Preserves existing `tabindex` (such as
 * `main#main-content` with `tabIndex={-1}`), and temporarily makes non-focusable
 * landmark/section targets programmatically focusable (`tabindex="-1"`, removed
 * on blur) so subsequent Tab navigation starts inside the target section.
 */
export function focusAnchorTarget(target: HTMLElement): void {
  if (typeof target.focus !== "function") return;

  const hasExplicitTabIndex =
    typeof target.hasAttribute === "function" &&
    target.hasAttribute("tabindex");
  const isNativelyFocusable =
    typeof target.matches === "function" &&
    target.matches(NATIVELY_FOCUSABLE_SELECTOR);

  if (!hasExplicitTabIndex && !isNativelyFocusable) {
    if (typeof target.setAttribute === "function") {
      target.setAttribute("tabindex", "-1");
    }
    if (typeof target.addEventListener === "function") {
      target.addEventListener(
        "blur",
        () => {
          if (typeof target.removeAttribute === "function") {
            target.removeAttribute("tabindex");
          }
        },
        { once: true },
      );
    }
  }

  target.focus({ preventScroll: true });
}

/**
 * Handle same-page `#anchor` clicks via `window.history.pushState` so Next.js 16
 * App Router copies its internal `__NA` / `__PRIVATE_NEXTJS_INTERNALS_TREE`
 * history state onto the hash entry. Also transfers keyboard focus to the target
 * element (preserving `preventScroll: true`) so skip links and keyboard-activated
 * fragment links keep normal tab order.
 */
export function handleSamePageAnchorClick(event: MouseEvent): boolean {
  if (
    typeof window === "undefined" ||
    typeof document === "undefined" ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return false;
  }

  const target = event.target as HTMLElement | null;
  const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!anchor) return false;
  if (anchor.hasAttribute("download")) return false;
  if (anchor.target && anchor.target !== "_self") return false;

  const rawHref = anchor.getAttribute("href") ?? "";
  if (!rawHref.includes("#")) return false;

  let resolved: URL;
  try {
    resolved = new URL(anchor.href, window.location.href);
  } catch {
    return false;
  }

  if (
    resolved.origin !== window.location.origin ||
    resolved.pathname !== window.location.pathname ||
    resolved.search !== window.location.search ||
    resolved.hash.length < 2
  ) {
    return false;
  }

  let targetId = "";
  try {
    targetId = decodeURIComponent(resolved.hash.slice(1));
  } catch {
    return false;
  }

  const targetEl = targetId ? document.getElementById(targetId) : null;
  if (!targetEl) {
    return false;
  }

  event.preventDefault();

  const nextUrl = `${resolved.pathname}${resolved.search}${resolved.hash}`;
  if (window.location.hash !== resolved.hash) {
    window.history.pushState(null, "", nextUrl);
    if (typeof Event === "function") {
      window.dispatchEvent(new Event("hashchange"));
    }
  }

  scrollToAnchorTarget(targetId, { smooth: true });
  focusAnchorTarget(targetEl);
  return true;
}

/**
 * Measure main commercial content bounds and currently visible, unhidden
 * `[data-site-section]` containers below the sticky header.
 * Excludes hidden panels, sticky nav overlap, and background content obscured
 * by open modal dialogs, and reports `isObscured` so the active clock pauses
 * whenever a dialog covers the page.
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
    isObscured: false,
    visibleSections,
  };
}
