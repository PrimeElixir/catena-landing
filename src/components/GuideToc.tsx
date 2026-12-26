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

export function GuideToc({ items }: { items: readonly GuideTocItem[] }) {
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

  return (
    <nav aria-label="Guide sections">
      <ol className="guide-toc-list">
        {items.map((item) => {
          const isActive = activeId === item.id;
          return (
            <li
              key={item.id}
              className={
                item.indent ? "guide-toc-item is-sub" : "guide-toc-item"
              }
            >
              <a
                href={`#${item.id}`}
                className={
                  isActive ? "guide-toc-link is-active" : "guide-toc-link"
                }
                aria-current={isActive ? "location" : undefined}
                onClick={() => {
                  setActiveId(item.id);
                  clickLockRef.current = {
                    id: item.id,
                    until: Date.now() + CLICK_LOCK_MS,
                  };
                }}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
