"use client";

import { useEffect, useRef, useState } from "react";

export interface GuideStepItem {
  readonly number: string;
  readonly id: string;
  readonly label: string;
  readonly hint: string;
}

const ACTIVATION_OFFSET_PX = 148;
const CLICK_LOCK_MS = 700;

export function GuideStepSequence({
  steps,
}: {
  steps: readonly GuideStepItem[];
}) {
  // Start with no step pre-selected so nothing implies prior progress or completion on load.
  const [activeId, setActiveId] = useState<string | null>(null);
  const clickLockRef = useRef<string | null>(null);
  const lockTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (steps.length === 0) return;

    let rafId: number | null = null;

    const armLock = (id: string) => {
      clickLockRef.current = id;
      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
      }
      lockTimerRef.current = window.setTimeout(() => {
        clickLockRef.current = null;
        lockTimerRef.current = null;
      }, CLICK_LOCK_MS);
    };

    const computeActive = (): string | null => {
      if (window.scrollY < 160 && !window.location.hash) {
        return null;
      }
      let current: string | null = null;
      for (const step of steps) {
        const el = document.getElementById(step.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= ACTIVATION_OFFSET_PX) {
          current = step.id;
        } else {
          break;
        }
      }
      return current;
    };

    const sync = () => {
      rafId = null;
      if (clickLockRef.current !== null) return;
      const next = computeActive();
      setActiveId((prev) => (prev === next ? prev : next));
    };

    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(sync);
    };

    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#/, "");
      const matched = steps.find((step) => step.id === hash);
      if (matched) {
        setActiveId(matched.id);
        armLock(matched.id);
      } else {
        schedule();
      }
    };

    const clearLock = () => {
      if (clickLockRef.current !== null) {
        clickLockRef.current = null;
        if (lockTimerRef.current !== null) {
          window.clearTimeout(lockTimerRef.current);
          lockTimerRef.current = null;
        }
        schedule();
      }
    };

    onHashChange();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("wheel", clearLock, { passive: true });
    window.addEventListener("touchstart", clearLock, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
        lockTimerRef.current = null;
      }
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("wheel", clearLock);
      window.removeEventListener("touchstart", clearLock);
    };
  }, [steps]);

  const handleSelect = (id: string) => {
    setActiveId(id);
    clickLockRef.current = id;
    if (lockTimerRef.current !== null) {
      window.clearTimeout(lockTimerRef.current);
    }
    lockTimerRef.current = window.setTimeout(() => {
      clickLockRef.current = null;
      lockTimerRef.current = null;
    }, CLICK_LOCK_MS);
  };

  return (
    <nav className="guide-step-seq" aria-label="Guide steps">
      <ol className="guide-step-list">
        {steps.map((step) => {
          const isActive = activeId === step.id;
          return (
            <li key={step.id} className="guide-step-item">
              <a
                href={`#${step.id}`}
                className={
                  isActive ? "guide-step-card is-active" : "guide-step-card"
                }
                aria-current={isActive ? "location" : undefined}
                onClick={() => handleSelect(step.id)}
              >
                <span className="guide-step-badge" aria-hidden="true">
                  {step.number}
                </span>
                <span className="guide-step-copy">
                  <span className="guide-step-label">{step.label}</span>
                  <span className="guide-step-hint">{step.hint}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
