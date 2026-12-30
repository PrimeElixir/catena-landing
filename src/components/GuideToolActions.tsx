"use client";

import { useRef, useState } from "react";
import { COPY_TEMPLATES, STAFF_CHECKLIST_ITEMS } from "@/data/guide-demand-readiness";
import { getActiveGuideContext, trackSiteEvent } from "@/lib/posthog";

type BuiltInTemplateKey = keyof typeof COPY_TEMPLATES;

export function CopyTemplateButton({
  templateKey,
  templateText,
  label,
}: {
  templateKey: string;
  templateText?: string;
  label: string;
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "fallback">("idle");

  const handleCopy = async () => {
    const text =
      templateText ??
      COPY_TEMPLATES[templateKey as BuiltInTemplateKey] ??
      "";
    if (!text) return;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
        setStatus("copied");
        trackSiteEvent("guide_template_copied", { template: templateKey });
        window.setTimeout(() => setStatus("idle"), 2600);
        return;
      }
    } catch {
      // Fall back to textarea selection
    }

    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      setStatus(ok ? "copied" : "fallback");
      if (ok) {
        trackSiteEvent("guide_template_copied", { template: templateKey });
      }
      window.setTimeout(() => setStatus("idle"), 2600);
    } catch {
      setStatus("fallback");
      window.setTimeout(() => setStatus("idle"), 3000);
    }
  };

  return (
    <span className="guide-action-inline">
      <button
        type="button"
        className="guide-tool-btn"
        onClick={handleCopy}
        data-copy-template={templateKey}
      >
        {status === "copied" ? "Copied to clipboard" : label}
      </button>
      <span className="sr-only" aria-live="polite">
        {status === "copied"
          ? `${label} copied to clipboard.`
          : status === "fallback"
            ? "Select and copy the template text below."
            : ""}
      </span>
    </span>
  );
}

export type GuidePrintScope = "full" | "scorecard" | "checklist";

export function PrintGuideButton({
  label = "Print guide & templates",
  scope = "full",
}: {
  label?: string;
  scope?: GuidePrintScope;
}) {
  const handlePrint = () => {
    const root = document.documentElement;
    const mql =
      typeof window.matchMedia === "function"
        ? window.matchMedia("print")
        : null;

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      delete root.dataset.printScope;
      window.removeEventListener("afterprint", cleanup);
      mql?.removeEventListener?.("change", handleMediaChange);
    };

    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (!event.matches) {
        cleanup();
      }
    };

    if (scope === "full") {
      delete root.dataset.printScope;
    } else {
      root.dataset.printScope = scope;
      window.addEventListener("afterprint", cleanup, { once: true });
      mql?.addEventListener?.("change", handleMediaChange);
    }

    trackSiteEvent("guide_printed", { scope });
    window.print();
  };

  return (
    <button
      type="button"
      className="guide-tool-btn"
      data-print-trigger={scope}
      onClick={handlePrint}
    >
      {label}
    </button>
  );
}

export function InteractiveStaffChecklist() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const startedForViewRef = useRef<string | null>(null);
  const completedForViewRef = useRef<string | null>(null);

  const completedCount = Object.values(checked).filter(Boolean).length;

  const toggle = (id: string) => {
    const wasChecked = Boolean(checked[id]);
    const nextValue = !wasChecked;
    const nextState = { ...checked, [id]: nextValue };
    setChecked(nextState);

    if (!nextValue) return;

    const viewKey =
      getActiveGuideContext()?.guide_view_id ?? "__local_checklist_view__";
    const nextCheckedCount = STAFF_CHECKLIST_ITEMS.reduce(
      (sum, item) => sum + (nextState[item.id] ? 1 : 0),
      0,
    );

    if (nextCheckedCount >= 1 && startedForViewRef.current !== viewKey) {
      startedForViewRef.current = viewKey;
      trackSiteEvent("guide_checklist_started");
    }

    if (
      nextCheckedCount === STAFF_CHECKLIST_ITEMS.length &&
      completedForViewRef.current !== viewKey
    ) {
      completedForViewRef.current = viewKey;
      trackSiteEvent("guide_checklist_completed");
    }
  };

  return (
    <div className="guide-checklist-wrap">
      <div className="guide-tool-bar no-print">
        <span className="guide-tool-meta">
          Personal injury demand letter checklist for staff ·{" "}
          <span className="num-tabular">
            {completedCount} of {STAFF_CHECKLIST_ITEMS.length} checked
          </span>
        </span>
        <div className="guide-tool-actions">
          <CopyTemplateButton
            templateKey="staffChecklist"
            label="Copy checklist & handoff line"
          />
          <PrintGuideButton label="Print checklist" scope="checklist" />
        </div>
      </div>

      <ul className="guide-checklist" aria-label="Personal injury demand letter checklist for staff">
        {STAFF_CHECKLIST_ITEMS.map((item) => {
          const isChecked = Boolean(checked[item.id]);
          return (
            <li
              key={item.id}
              className={`guide-checklist-item ${isChecked ? "is-checked" : ""}`}
            >
              <label className="guide-check-label">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggle(item.id)}
                  className="guide-checkbox"
                />
                <span className="guide-check-text">
                  <strong>{item.lead}</strong> {item.body}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
