"use client";

import { useEffect, useRef, useState } from "react";

export interface GuideTocItem {
  readonly id: string;
  readonly label: string;
  readonly observeId?: string;
  readonly indent?: boolean;
}

const ACTIVATION_OFFSET_PX = 140;
const BOTTOM_THRESHOLD_PX = 24;
const CLICK_LOCK_MS = 700;
const FLOATING_TRIGGER_SCROLL_PX = 360;

function useActiveGuideSection(items: readonly GuideTocItem[]) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");
  const clickLockRef = useRef<{ id: string; until: number } | null>(null);

  useEffect(() => {
    if (items.length === 0) return;

    let rafId: number | null = null;
    let isFirstSync = true;

    const computeActiveId = (): string => {
      const doc = document.documentElement;
      const scrollBottom = window.innerHeight + window.scrollY;
      if (
        doc.scrollHeight > window.innerHeight + 60 &&
        scrollBottom >= doc.scrollHeight - BOTTOM_THRESHOLD_PX
      ) {
        return items[items.length - 1].id;
      }

      let current = items[0].id;
      for (const item of items) {
        const el = document.getElementById(item.observeId ?? item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= ACTIVATION_OFFSET_PX) {
          current = item.id;
        } else {
          break;
        }
      }
      return current;
    };

    const updateActive = () => {
      rafId = null;

      if (isFirstSync) {
        isFirstSync = false;
        const initialHash = window.location.hash.replace(/^#/, "");
        const initialMatch = items.find(
          (item) => item.id === initialHash || item.observeId === initialHash,
        );
        if (initialMatch) {
          setActiveId(initialMatch.id);
          return;
        }
      }

      const lock = clickLockRef.current;
      if (lock) {
        if (Date.now() < lock.until) {
          return;
        }
        clickLockRef.current = null;
      }

      const next = computeActiveId();
      setActiveId((prev) => (prev === next ? prev : next));
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateActive);
    };

    const clearLockOnUserInput = () => {
      if (clickLockRef.current) {
        clickLockRef.current = null;
        scheduleUpdate();
      }
    };

    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#/, "");
      const matched = items.find(
        (item) => item.id === hash || item.observeId === hash,
      );
      if (matched) {
        setActiveId(matched.id);
        clickLockRef.current = {
          id: matched.id,
          until: Date.now() + CLICK_LOCK_MS,
        };
      } else {
        scheduleUpdate();
      }
    };

    scheduleUpdate();

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    window.addEventListener("hashchange", handleHashChange);
    window.addEventListener("wheel", clearLockOnUserInput, { passive: true });
    window.addEventListener("touchstart", clearLockOnUserInput, {
      passive: true,
    });

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("hashchange", handleHashChange);
      window.removeEventListener("wheel", clearLockOnUserInput);
      window.removeEventListener("touchstart", clearLockOnUserInput);
    };
  }, [items]);

  const selectItem = (id: string) => {
    setActiveId(id);
    clickLockRef.current = {
      id,
      until: Date.now() + CLICK_LOCK_MS,
    };
  };

  return { activeId, selectItem };
}

function TocLinkList({
  items,
  activeId,
  onSelect,
}: {
  items: readonly GuideTocItem[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <ol className="guide-toc-list">
      {items.map((item) => {
        const isActive = activeId === item.id;
        return (
          <li
            key={item.id}
            className={item.indent ? "guide-toc-item is-sub" : "guide-toc-item"}
          >
            <a
              href={`#${item.id}`}
              className={
                isActive ? "guide-toc-link is-active" : "guide-toc-link"
              }
              aria-current={isActive ? "location" : undefined}
              onClick={() => onSelect(item.id)}
            >
              {item.label}
            </a>
          </li>
        );
      })}
    </ol>
  );
}

export function GuideToc({ items }: { items: readonly GuideTocItem[] }) {
  const { activeId, selectItem } = useActiveGuideSection(items);

  return (
    <nav aria-label="Guide sections">
      <TocLinkList items={items} activeId={activeId} onSelect={selectItem} />
    </nav>
  );
}

export function GuideMobileToc({ items }: { items: readonly GuideTocItem[] }) {
  const { activeId, selectItem } = useActiveGuideSection(items);
  const [inlineOpen, setInlineOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [showFloating, setShowFloating] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let rafId: number | null = null;
    const syncFloating = () => {
      rafId = null;
      const shouldShow = window.scrollY > FLOATING_TRIGGER_SCROLL_PX;
      setShowFloating((prev) => (prev === shouldShow ? prev : shouldShow));
    };
    const scheduleSync = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(syncFloating);
    };

    scheduleSync();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", scheduleSync);
    };
  }, []);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSheetOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sheetOpen]);

  return (
    <>
      {/* Collapsed inline "On this page" disclosure below the title (mobile/tablet only) */}
      <div className="guide-mobile-toc no-print">
        <button
          type="button"
          className="guide-mobile-toc-toggle"
          aria-expanded={inlineOpen}
          aria-controls="guide-mobile-toc-panel"
          onClick={() => setInlineOpen((prev) => !prev)}
        >
          <span className="guide-mobile-toc-toggle-label">On this page</span>
          <span className="guide-mobile-toc-chevron" aria-hidden="true">
            {inlineOpen ? "−" : "+"}
          </span>
        </button>
        {inlineOpen && (
          <nav
            id="guide-mobile-toc-panel"
            className="guide-mobile-toc-panel"
            aria-label="On this page"
          >
            <TocLinkList
              items={items}
              activeId={activeId}
              onSelect={(id) => {
                selectItem(id);
                setInlineOpen(false);
              }}
            />
          </nav>
        )}
      </div>

      {/* Single small floating "Contents" pill button while scrolling (mobile/tablet only) */}
      {showFloating && !sheetOpen && (
        <button
          ref={triggerRef}
          type="button"
          className="guide-floating-contents-btn no-print"
          aria-haspopup="dialog"
          aria-expanded={sheetOpen}
          aria-controls="guide-contents-sheet"
          onClick={() => setSheetOpen(true)}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2.5 4h11M2.5 8h11M2.5 12h7.5"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
          <span>Contents</span>
        </button>
      )}

      {/* Compact mobile Contents popover sheet */}
      {sheetOpen && (
        <div
          className="guide-contents-backdrop no-print"
          role="presentation"
          onClick={() => {
            setSheetOpen(false);
            triggerRef.current?.focus();
          }}
        >
          <div
            id="guide-contents-sheet"
            className="guide-contents-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Guide contents"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="guide-contents-sheet-head">
              <span className="guide-toc-title" style={{ margin: 0 }}>
                On this page
              </span>
              <button
                type="button"
                className="guide-contents-close"
                aria-label="Close contents"
                onClick={() => {
                  setSheetOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                &times;
              </button>
            </div>
            <nav aria-label="Guide sections">
              <TocLinkList
                items={items}
                activeId={activeId}
                onSelect={(id) => {
                  selectItem(id);
                  setSheetOpen(false);
                }}
              />
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
