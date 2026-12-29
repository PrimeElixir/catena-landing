"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { BriarwoodPtStrip } from "@/components/proof/BriarwoodPtStrip";
import { DraftDemandLetterView } from "@/components/proof/DraftDemandLetterView";
import { ScopeBoundariesView } from "@/components/proof/ScopeBoundariesView";
import { SpecialsAuditBridge } from "@/components/proof/SpecialsAuditBridge";
import { TreatmentTimelineChart } from "@/components/proof/TreatmentTimelineChart";
import { COMMERCIAL } from "@/data/commercial";
import {
  MATTER_2048_BINDER,
  MATTER_2048_CLAIM_TRACES,
  MATTER_2048_PROOF,
  SAMPLE_TAG,
  type ClaimTraceEntry,
  type ClaimTraceJump,
} from "@/data/sample-matters";
import { CONTACT_EMAIL } from "@/lib/booking";
import { trackSiteEvent } from "@/lib/posthog";
import { focusAnchorTarget } from "@/lib/site-telemetry";

type BinderTab = "letter" | "chronology" | "specials" | "exhibits" | "scope";
type TimelineMode = "attorney" | "exhibit";

const TABS: ReadonlyArray<{ id: BinderTab; label: string }> = [
  { id: "letter", label: "Letter" },
  { id: "chronology", label: "Chronology" },
  { id: "specials", label: "Specials" },
  { id: "exhibits", label: "Gaps" },
  { id: "scope", label: "Scope" },
];

const AUG28_TABS: ReadonlyArray<{ id: Exclude<BinderTab, "scope">; label: string }> = [
  { id: "letter", label: "Draft letter" },
  { id: "chronology", label: "Chronology" },
  { id: "specials", label: "Specials audit" },
  { id: "exhibits", label: "Gaps & decisions" },
];

const AUG28_CHRONOLOGY_ROWS = [
  {
    id: "aug28-chron-0409-ems",
    date: "04/09",
    provider: "Redwood Valley EMS",
    summary: "Scene response (17:18 EDT), acute cervical pain 8/10, cervical collar, ambulance transport to ED.",
    notesRef: "Ex. A-R1",
    billRef: "Ex. A-B1",
    amount: "$1,180",
    internalOnly: false,
  },
  {
    id: "aug28-chron-0409-ed",
    date: "04/09",
    provider: "Lindenwood Regional Medical Center ED",
    summary: "ED evaluation, cervical spine CT without contrast, acute parenteral analgesia, orthopedic referral.",
    notesRef: "Ex. E-R1–R5",
    billRef: "Ex. E-B1",
    amount: "$3,420",
    internalOnly: false,
  },
  {
    id: "aug28-chron-0412",
    date: "04/12",
    provider: "Alder Creek Orthopedics",
    summary: "Initial consult, cervical and lumbar radiographs, cervical collar dispensed, lumbar MRI ordered.",
    notesRef: "Ex. B-N1–N3",
    billRef: "Ex. B-B1 ($995 of $4,200)",
    amount: "$995*",
    internalOnly: false,
  },
  {
    id: "aug28-chron-0503",
    date: "05/03",
    provider: "Clearview Spine Imaging",
    summary: "Lumbar MRI without contrast confirming focal L4–L5 posterior disc protrusion with mild foraminal narrowing.",
    notesRef: "Ex. C-R1",
    billRef: "Ex. C-B1",
    amount: "$1,840",
    internalOnly: false,
  },
  {
    id: "aug28-chron-0508",
    date: "05/08",
    provider: "Alder Creek Orthopedics",
    summary: "MRI review, flexible lumbar brace prescribed, and referral for physical therapy.",
    notesRef: "Ex. B-N4–N5",
    billRef: "Ex. B-B1 ($470 of $4,200)",
    amount: "$470*",
    internalOnly: false,
  },
  {
    id: "aug28-chron-0510-0728",
    date: "05/10–07/28",
    provider: "Briarwood Physical Therapy",
    summary: "Initial PT evaluation (May 10) and 10 documented rehabilitation sessions through July 28.",
    notesRef: "Ex. D-S1–S11",
    billRef: "Ex. D-B1",
    amount: "$2,420",
    internalOnly: false,
  },
  {
    id: "aug28-chron-0529-0605",
    date: "05/29–06/05",
    provider: "Alder Creek Orthopedics",
    summary: "Established orthopedic re-evaluation (05/29, $330) and pre-procedure evaluation and consent review (06/05, $215).",
    notesRef: "Ex. B-N6–N7",
    billRef: "Ex. B-B1 ($545 of $4,200)",
    amount: "$545*",
    internalOnly: false,
  },
  {
    id: "aug28-chron-0612",
    date: "06/12",
    provider: "Alder Creek Orthopedics",
    summary: "Fluoroscopy-guided lumbar facet injections at L4–L5 and L5–S1 with triamcinolone medication.",
    notesRef: "Ex. B-N8–N9",
    billRef: "Ex. B-B1 ($1,315 of $4,200)",
    amount: "$1,315*",
    internalOnly: false,
  },
  {
    id: "aug28-chron-0626-0728",
    date: "06/26–07/28",
    provider: "Alder Creek Orthopedics",
    summary: "Post-injection follow-up (06/26, $330), pre-discharge re-evaluation (07/14, $330), and final orthopedic discharge with home exercise program (07/28, $215).",
    notesRef: "Ex. B-N10–N12",
    billRef: "Ex. B-B1 ($875 of $4,200)",
    amount: "$875*",
    internalOnly: false,
  },
  {
    id: "aug28-chron-0721-esc",
    date: "07/21",
    provider: "Retrieval log · Lindenwood Regional ED",
    summary: "Supervisor escalation on open hospital request; HIM Director escalation August 25 cleared Ex. E ($3,420) on August 27.",
    notesRef: "Retrieval log",
    billRef: "Cleared 08/27",
    amount: "Resolved",
    internalOnly: true,
  },
  {
    id: "aug28-chron-0820-pt",
    date: "08/20",
    provider: "Audit log · Briarwood Physical Therapy",
    summary: "Three follow-ups produced no signed note for 07/19 ($220); request closed under firm instructions. Separate 06/18 $75 missed-visit fee also stayed excluded.",
    notesRef: "Ex. D-B1",
    billRef: "Excluded",
    amount: "-$295",
    internalOnly: true,
  },
] as const;

const AUG28_SPECIALS_ROWS = [
  {
    id: "aug28-spec-ems",
    provider: "Redwood Valley EMS",
    exhibit: "Ex. A-R1 / Ex. A-B1",
    detail: "April 9 scene run sheet and itemized ground ambulance transport bill verified.",
    verified: "$1,180",
  },
  {
    id: "aug28-spec-ortho",
    provider: "Alder Creek Orthopedics",
    exhibit: "Ex. B-N1–N12 / Ex. B-B1",
    detail: "14 itemized lines verified after replacing one-line balance summary. Includes April 12 ($995, Ex. B-N1–N3) and June 12 ($1,315, Ex. B-N8–N9) subtotals counted once.",
    verified: "$4,200",
  },
  {
    id: "aug28-spec-mri",
    provider: "Clearview Spine Imaging",
    exhibit: "Ex. C-R1 / Ex. C-B1",
    detail: "May 3 lumbar MRI report and technical/professional billing matched to April 12 orthopedic referral.",
    verified: "$1,840",
  },
  {
    id: "aug28-spec-briarwood",
    provider: "Briarwood Physical Therapy",
    exhibit: "Ex. D-S1–S11 / Ex. D-B1",
    detail: "$2,715 submitted less $75 missed-visit fee (excluded separately) and $220 undocumented July 19 visit = $2,420 across 11 supported visits.",
    verified: "$2,420",
  },
  {
    id: "aug28-spec-ed",
    provider: "Lindenwood Regional Medical Center ED",
    exhibit: "Ex. E-R1–R5 / Ex. E-B1",
    detail: "April 9 ED chart and UB-04 facility bill cleared August 27 (distinct from EMS) and added to the August 28 handoff.",
    verified: "$3,420",
  },
] as const;

export function InspectInterimDraftLink({
  className = "btn-primary",
  children = "Inspect August 10 interim draft",
}: {
  className?: string;
  children?: string;
}) {
  return (
    <a
      href="#rtd-demand-binder"
      className={className}
      onClick={(event) => {
        event.preventDefault();
        window.dispatchEvent(new CustomEvent("catena:open-interim-draft"));
      }}
    >
      {children}
    </a>
  );
}

export function DemandBinder({
  id,
  theme = "dark",
  showBoundaryStrip = true,
  showPrintAction = false,
  showPriceLabel = false,
  variant = "interim_aug10",
  telemetrySource = "records_to_demand",
}: {
  id?: string;
  theme?: "dark" | "light";
  showBoundaryStrip?: boolean;
  showPrintAction?: boolean;
  showPriceLabel?: boolean;
  variant?: "interim_aug10" | "handoff_aug28";
  telemetrySource?: string;
}) {
  const isAug28 = variant === "handoff_aug28";
  const [activeTab, setActiveTab] = useState<BinderTab>("letter");
  const [timelineMode, setTimelineMode] = useState<TimelineMode>("attorney");
  const [selectedClaimId, setSelectedClaimId] =
    useState<ClaimTraceEntry["id"]>("briarwood-pt");
  const [highlightedTargetId, setHighlightedTargetId] = useState<string | null>(
    null,
  );
  const [returnContext, setReturnContext] = useState<{
    claimId: ClaimTraceEntry["id"];
    contextLabel: string;
    returnOrigin?: "hero" | "letter";
    returnElementId?: string;
    returnButtonLabel?: string;
  } | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const letterTabRef = useRef<HTMLButtonElement | null>(null);
  const traceSectionRef = useRef<HTMLDivElement | null>(null);
  const claimButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const jumpToAug28Evidence = useCallback(
    (
      tab: Exclude<BinderTab, "scope">,
      targetId: string,
      contextLabel: string,
      options: {
        source?: string;
        returnOrigin?: "hero" | "letter";
        returnElementId?: string;
        returnButtonLabel?: string;
      } = {},
    ) => {
      const {
        source = telemetrySource,
        returnOrigin = "letter",
        returnElementId,
        returnButtonLabel =
          returnOrigin === "hero"
            ? "Back to August 28 excerpt"
            : "Back to Draft letter",
      } = options;
      setActiveTab(tab);
      setHighlightedTargetId(targetId);
      setReturnContext({
        claimId: "briarwood-pt",
        contextLabel,
        returnOrigin,
        returnElementId,
        returnButtonLabel,
      });
      trackSiteEvent("binder_tab_selected", {
        tab,
        source,
      });
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const primaryEl = targetId ? document.getElementById(targetId) : null;
          const mobileEl = targetId
            ? document.getElementById(`${targetId}-mobile`)
            : null;
          const targetEl =
            (primaryEl && primaryEl.offsetParent !== null
              ? primaryEl
              : mobileEl && mobileEl.offsetParent !== null
                ? mobileEl
                : null) ?? wrapperRef.current;
          if (targetEl) {
            const reduced = window.matchMedia(
              "(prefers-reduced-motion: reduce)",
            ).matches;
            targetEl.scrollIntoView({
              behavior: reduced ? "auto" : "smooth",
              block: "center",
            });
            focusAnchorTarget(targetEl);
          }
        });
      });
    },
    [telemetrySource],
  );

  const handleReturnFromAug28Evidence = useCallback(() => {
    const origin = returnContext?.returnOrigin ?? "letter";
    const returnId = returnContext?.returnElementId;
    setHighlightedTargetId(null);
    setReturnContext(null);

    if (origin === "hero") {
      window.requestAnimationFrame(() => {
        const originEl = returnId ? document.getElementById(returnId) : null;
        if (originEl) {
          const reduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
          ).matches;
          originEl.scrollIntoView({
            behavior: reduced ? "auto" : "smooth",
            block: "center",
          });
          focusAnchorTarget(originEl);
        }
      });
      return;
    }

    setActiveTab("letter");
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const originEl = returnId
          ? document.getElementById(returnId)
          : letterTabRef.current;
        if (originEl) {
          const reduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
          ).matches;
          originEl.scrollIntoView({
            behavior: reduced ? "auto" : "smooth",
            block: "center",
          });
          focusAnchorTarget(originEl);
        }
      });
    });
  }, [returnContext]);

  const openLetterAndScroll = useCallback(() => {
    setActiveTab("letter");
    setHighlightedTargetId(null);
    setReturnContext(null);
    trackSiteEvent("binder_tab_selected", {
      tab: "letter",
      source: isAug28 ? telemetrySource : "inspect_interim_draft_cta",
    });
    if (!isAug28 && window.location.hash !== "#rtd-demand-binder") {
      window.history.replaceState(null, "", "#rtd-demand-binder");
    }
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const targetEl = wrapperRef.current;
        if (targetEl) {
          const reduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
          ).matches;
          targetEl.scrollIntoView({
            behavior: reduced ? "auto" : "smooth",
            block: "start",
          });
        }
        letterTabRef.current?.focus({ preventScroll: true });
      });
    });
  }, [isAug28, telemetrySource]);

  useEffect(() => {
    if (isAug28) {
      const onDemandJump = (event: Event) => {
        const detail = (
          event as CustomEvent<{
            tab?: Exclude<BinderTab, "scope">;
            targetId?: string;
            returnElementId?: string;
          }>
        ).detail;
        const tab = detail?.tab ?? "letter";
        const targetId = detail?.targetId ?? "";
        const label =
          targetId === "aug28-chron-0508"
            ? "May 8 physical therapy referral (Ex. B-N4–N5)"
            : targetId === "aug28-spec-briarwood"
              ? "Briarwood Physical Therapy calculation ($2,715 - $75 - $220 = $2,420)"
              : "Simulated Matter #2048 evidence";
        jumpToAug28Evidence(tab, targetId, label, {
          source: telemetrySource,
          returnOrigin: "hero",
          returnElementId: detail?.returnElementId,
          returnButtonLabel: "Back to August 28 excerpt",
        });
      };
      window.addEventListener("catena:demand-binder-jump", onDemandJump);
      return () => {
        window.removeEventListener("catena:demand-binder-jump", onDemandJump);
      };
    }

    const onInspectDraft = () => openLetterAndScroll();
    const onHashChange = () => {
      if (
        window.location.hash === "#rtd-demand-binder" ||
        window.location.hash === "#rtd-full-outward-draft"
      ) {
        setActiveTab("letter");
        setHighlightedTargetId(null);
        setReturnContext(null);
      }
    };
    window.addEventListener("catena:open-interim-draft", onInspectDraft);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      window.removeEventListener("catena:open-interim-draft", onInspectDraft);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [isAug28, jumpToAug28Evidence, openLetterAndScroll, telemetrySource]);

  const handleAug28TabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % AUG28_TABS.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + AUG28_TABS.length) % AUG28_TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = AUG28_TABS.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    const nextTab = AUG28_TABS[nextIndex];
    setActiveTab(nextTab.id);
    setHighlightedTargetId(null);
    setReturnContext(null);
    trackSiteEvent("binder_tab_selected", {
      tab: nextTab.id,
      source: telemetrySource,
    });
    const nextBtn = document.getElementById(`dp3-binder-tab-${nextTab.id}`);
    nextBtn?.focus();
  };

  const pkg = COMMERCIAL.demandPackageDeliverable;

  const visibleAug28Chron =
    timelineMode === "exhibit"
      ? AUG28_CHRONOLOGY_ROWS.filter((r) => !r.internalOnly)
      : AUG28_CHRONOLOGY_ROWS;

  if (isAug28) {
    return (
      <div
        ref={wrapperRef}
        id={id}
        className={`binder-wrapper ${theme === "light" ? "is-light" : ""}`}
      >
        <div className="binder-screen-only">
          <div className="binder-controls">
            <div
              className="segmented-control"
              role="tablist"
              aria-label="Simulated Matter #2048 August 28 demand package sections"
            >
              {AUG28_TABS.map((t, idx) => {
                const selected = t.id === activeTab;
                return (
                  <button
                    key={t.id}
                    id={`dp3-binder-tab-${t.id}`}
                    ref={t.id === "letter" ? letterTabRef : undefined}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`dp3-binder-panel-${t.id}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => {
                      setActiveTab(t.id);
                      setHighlightedTargetId(null);
                      setReturnContext(null);
                      trackSiteEvent("binder_tab_selected", {
                        tab: t.id,
                        source: telemetrySource,
                      });
                    }}
                    onKeyDown={(e) => handleAug28TabKeyDown(e, idx)}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
            <span
              className="data-mono"
              style={{ color: "var(--status-verified)" }}
            >
              5 providers verified · Aug 28 handoff · $13,060
            </span>
          </div>

          <div
            className={`binder-sheet ${theme === "light" ? "is-light" : ""}`}
          >
            <div className="binder-sheet-header">
              <div style={{ display: "grid", gap: "0.25rem" }}>
                <div>
                  <strong>
                    Simulated Matter #2048 · August 28 attorney handoff ($13,060
                    verified across Exhibits A–E)
                  </strong>
                </div>
                <span className="muted" style={{ fontSize: "var(--text-sm)" }}>
                  {MATTER_2048_BINDER.ownerLine} · {SAMPLE_TAG}
                </span>
              </div>
              <div>
                <span className="data-mono">
                  $13,355 raw &rarr; $13,280 clinical &rarr; $13,060 verified
                </span>
              </div>
            </div>

            <div className="rtd-binder-body">
              {returnContext && activeTab !== "letter" && (
                <div
                  className="rtd-return-bar"
                  role="region"
                  aria-label="Return to originating excerpt or draft citation"
                >
                  <span>
                    Inspecting source evidence:{" "}
                    <strong>{returnContext.contextLabel}</strong>
                  </span>
                  <button
                    type="button"
                    className="rtd-return-btn"
                    onClick={handleReturnFromAug28Evidence}
                  >
                    &larr;{" "}
                    {returnContext.returnButtonLabel ?? "Back to Draft letter"}
                  </button>
                </div>
              )}

              {activeTab === "letter" && (
                <div
                  id="dp3-binder-panel-letter"
                  role="tabpanel"
                  aria-labelledby="dp3-binder-tab-letter"
                >
                  <div className="dp3-aug28-letter-meta">
                    <span>
                      <strong>Mercer &amp; Thorne Injury Law</strong> · August
                      28, 2025 · Re: Bodily Injury Settlement Offer · Sample
                      Claimant D.R. (DOL: April 9, 2025)
                    </span>
                    <span className="dp3-aug28-specials-tag">
                      Exhibits A–E enclosed · $13,060 verified
                    </span>
                  </div>

                  <div className="dp3-aug28-letter-prose">
                    <p>
                      <strong>
                        I. Collision, Emergency Transport &amp; Emergency
                        Department Care.
                      </strong>{" "}
                      On April 9, 2025, at approximately 17:18 EDT, your insured
                      struck the rear of Sample Claimant D.R.&apos;s stationary
                      vehicle at an intersection. Redwood Valley EMS documented
                      acute cervical pain (8/10), applied a cervical
                      immobilization collar, and transported D.R. by ambulance
                      to Lindenwood Regional Medical Center (
                      <button
                        id="dp3-letter-cite-ems"
                        type="button"
                        className="dp3-cite-btn rtd-jump-btn"
                        onClick={() =>
                          jumpToAug28Evidence(
                            "specials",
                            "aug28-spec-ems",
                            "Ex. A · Redwood Valley EMS ($1,180)",
                            { returnElementId: "dp3-letter-cite-ems" },
                          )
                        }
                      >
                        Ex. A · $1,180
                      </button>
                      ). At Lindenwood Regional Emergency Department, physicians
                      completed an emergency evaluation, obtained a cervical
                      spine CT scan without contrast to rule out acute fracture,
                      and administered acute parenteral analgesia before
                      discharging D.R. with orthopedic follow-up instructions (
                      <button
                        id="dp3-letter-cite-ed"
                        type="button"
                        className="dp3-cite-btn rtd-jump-btn"
                        onClick={() =>
                          jumpToAug28Evidence(
                            "specials",
                            "aug28-spec-ed",
                            "Ex. E · Lindenwood Regional ED ($3,420)",
                            { returnElementId: "dp3-letter-cite-ed" },
                          )
                        }
                      >
                        Ex. E · $3,420
                      </button>
                      ).
                    </p>

                    <p>
                      <strong>
                        II. Orthopedic Evaluation &amp; Objective MRI Findings.
                      </strong>{" "}
                      On April 12, 2025, D.R. presented to Alder Creek
                      Orthopedics with persistent neck stiffness and radiating
                      lumbar pain; radiographs were obtained, a cervical collar
                      was dispensed, and a lumbar MRI was ordered (
                      <button
                        id="dp3-letter-cite-0412"
                        type="button"
                        className="dp3-cite-btn rtd-jump-btn"
                        onClick={() =>
                          jumpToAug28Evidence(
                            "chronology",
                            "aug28-chron-0412",
                            "Ex. B-N1–N3 · April 12 orthopedic evaluation",
                            { returnElementId: "dp3-letter-cite-0412" },
                          )
                        }
                      >
                        Ex. B-N1–N3
                      </button>
                      ). On May 3, 2025, an outpatient lumbar MRI without
                      contrast at Clearview Spine Imaging confirmed a focal
                      L4–L5 posterior disc protrusion with mild bilateral neural
                      foraminal narrowing (
                      <button
                        id="dp3-letter-cite-mri"
                        type="button"
                        className="dp3-cite-btn rtd-jump-btn"
                        onClick={() =>
                          jumpToAug28Evidence(
                            "specials",
                            "aug28-spec-mri",
                            "Ex. C · Clearview Spine Imaging ($1,840)",
                            { returnElementId: "dp3-letter-cite-mri" },
                          )
                        }
                      >
                        Ex. C · $1,840
                      </button>
                      ).
                    </p>

                    <p>
                      <strong>
                        III. Rehabilitative &amp; Interventional Treatment
                        Course.
                      </strong>{" "}
                      At the May 8, 2025 MRI review, Alder Creek Orthopedics
                      prescribed a flexible lumbar brace and referred D.R. for
                      physical therapy (
                      <button
                        id="dp3-letter-cite-0508"
                        type="button"
                        className="dp3-cite-btn rtd-jump-btn"
                        onClick={() =>
                          jumpToAug28Evidence(
                            "chronology",
                            "aug28-chron-0508",
                            "Ex. B-N4–N5 · May 8 lumbar brace and PT referral",
                            { returnElementId: "dp3-letter-cite-0508" },
                          )
                        }
                      >
                        Ex. B-N4–N5
                      </button>
                      ). D.R. completed an initial evaluation at Briarwood
                      Physical Therapy on May 10 and ten documented
                      rehabilitation sessions through July 28 (
                      <button
                        id="dp3-letter-cite-pt"
                        type="button"
                        className="dp3-cite-btn rtd-jump-btn"
                        onClick={() =>
                          jumpToAug28Evidence(
                            "specials",
                            "aug28-spec-briarwood",
                            "Ex. D · Briarwood Physical Therapy ($2,420)",
                            { returnElementId: "dp3-letter-cite-pt" },
                          )
                        }
                      >
                        Ex. D · $2,420
                      </button>
                      ). On June 12, 2025, the orthopedist performed
                      fluoroscopy-guided lumbar facet injections at L4–L5 and
                      L5–S1 with triamcinolone medication (
                      <button
                        id="dp3-letter-cite-0612"
                        type="button"
                        className="dp3-cite-btn rtd-jump-btn"
                        onClick={() =>
                          jumpToAug28Evidence(
                            "chronology",
                            "aug28-chron-0612",
                            "Ex. B-N8–N9 · June 12 lumbar facet procedure notes",
                            { returnElementId: "dp3-letter-cite-0612" },
                          )
                        }
                      >
                        Ex. B-N8–N9
                      </button>
                      ), followed by reassessments on June 26 and July 14 and
                      discharge on July 28 with a home exercise program (
                      <button
                        id="dp3-letter-cite-ortho"
                        type="button"
                        className="dp3-cite-btn rtd-jump-btn"
                        onClick={() =>
                          jumpToAug28Evidence(
                            "specials",
                            "aug28-spec-ortho",
                            "Ex. B · Alder Creek Orthopedics ($4,200 total)",
                            { returnElementId: "dp3-letter-cite-ortho" },
                          )
                        }
                      >
                        Ex. B · $4,200 total
                      </button>
                      ).
                    </p>

                    <p>
                      <strong>
                        IV. Documented Impact &amp; Functional Limitations.
                      </strong>{" "}
                      During recovery, D.R. experienced persistent nighttime
                      lumbar stiffness interrupting sleep, could not lift more
                      than twenty pounds or drive longer than thirty minutes
                      without radiating back pain, and missed four workdays
                      following the collision and June 12 procedure.
                    </p>
                  </div>

                  <div className="dp3-aug28-counsel-bar">
                    <span>
                      <strong>
                        Settlement demand · [Amount set by counsel]
                      </strong>{" "}
                      · Statutory offer terms, final edits, and authorization to
                      send remain exclusively with your attorney.
                    </span>
                    <button
                      id="dp3-letter-cite-decisions"
                      type="button"
                      className="rtd-jump-btn"
                      onClick={() =>
                        jumpToAug28Evidence(
                          "exhibits",
                          "aug28-decisions-top",
                          "Gaps & decisions for counsel review",
                          { returnElementId: "dp3-letter-cite-decisions" },
                        )
                      }
                    >
                      Review exclusions &amp; counsel decisions &rarr;
                    </button>
                  </div>
                </div>
              )}

              {activeTab === "chronology" && (
                <div
                  id="dp3-binder-panel-chronology"
                  role="tabpanel"
                  aria-labelledby="dp3-binder-tab-chronology"
                >
                  <div className="chronology-toolbar">
                    <span className="proof-meta-inline">
                      August 28 clinical timeline · $13,060 verified across 5
                      providers
                    </span>
                    <div
                      className="segmented-toggle"
                      role="group"
                      aria-label="Chronology audience view"
                    >
                      <button
                        type="button"
                        className={`seg-btn ${timelineMode === "attorney" ? "is-active" : ""}`}
                        onClick={() => {
                          setTimelineMode("attorney");
                          trackSiteEvent("timeline_view_toggled", {
                            mode: "attorney",
                            source: telemetrySource,
                          });
                        }}
                      >
                        Attorney View
                      </button>
                      <button
                        type="button"
                        className={`seg-btn ${timelineMode === "exhibit" ? "is-active" : ""}`}
                        onClick={() => {
                          setTimelineMode("exhibit");
                          trackSiteEvent("timeline_view_toggled", {
                            mode: "exhibit",
                            source: telemetrySource,
                          });
                        }}
                      >
                        Exhibit View
                      </button>
                    </div>
                  </div>

                  <TreatmentTimelineChart active variant="handoff_aug28" />

                  {/* Desktop full chronology table */}
                  <div className="dp3-table-wrap dp3-desktop-only">
                    <table className="dp3-data-table">
                      <thead>
                        <tr>
                          <th scope="col">Date</th>
                          <th scope="col">Provider</th>
                          <th scope="col">Documented milestone</th>
                          <th scope="col">Clinical notes / bill</th>
                          <th scope="col" className="dp3-amt-cell">
                            Amount
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleAug28Chron.map((row) => (
                          <tr
                            key={row.id}
                            id={row.id}
                            className={
                              highlightedTargetId === row.id
                                ? "is-highlighted"
                                : undefined
                            }
                          >
                            <td>
                              <strong>{row.date}</strong>
                            </td>
                            <td>
                              <strong>{row.provider}</strong>
                            </td>
                            <td>
                              {row.summary}
                              {highlightedTargetId === row.id && returnContext ? (
                                <div className="dp3-inline-return-wrap">
                                  <button
                                    type="button"
                                    className="dp3-inline-return-btn rtd-return-btn"
                                    onClick={handleReturnFromAug28Evidence}
                                  >
                                    &larr;{" "}
                                    {returnContext.returnButtonLabel ??
                                      "Back to Draft letter"}
                                  </button>
                                </div>
                              ) : null}
                            </td>
                            <td>
                              <span
                                className={`dp3-exhibit-tag${row.internalOnly ? " is-note" : ""}`}
                              >
                                {row.notesRef}
                              </span>
                              <span className="dp3-subnote">{row.billRef}</span>
                            </td>
                            <td className="dp3-amt-cell">
                              <strong>{row.amount}</strong>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Phone compact expandable chronology rows (all entries accessible) */}
                  <div className="dp3-mobile-list dp3-mobile-only">
                    {visibleAug28Chron.map((row) => (
                      <div
                        key={row.id}
                        id={`${row.id}-mobile`}
                        className={`dp3-mobile-row${highlightedTargetId === row.id ? " is-highlighted" : ""}`}
                      >
                        <div className="dp3-mobile-row-top">
                          <strong>
                            {row.date} · {row.provider}
                          </strong>
                          <span className="dp3-mobile-row-meta">
                            {row.amount}
                          </span>
                        </div>
                        <p className="dp3-mobile-row-summary">
                          {row.notesRef} · {row.billRef}
                        </p>
                        <details
                          className="dp3-mobile-details"
                          open={highlightedTargetId === row.id}
                        >
                          <summary>Clinical entry</summary>
                          <div className="dp3-mobile-details-body">
                            <p>{row.summary}</p>
                            {highlightedTargetId === row.id && returnContext ? (
                              <div className="dp3-inline-return-wrap">
                                <button
                                  type="button"
                                  className="dp3-inline-return-btn rtd-return-btn"
                                  onClick={handleReturnFromAug28Evidence}
                                >
                                  &larr;{" "}
                                  {returnContext.returnButtonLabel ??
                                    "Back to Draft letter"}
                                </button>
                              </div>
                            ) : null}
                          </div>
                        </details>
                      </div>
                    ))}
                  </div>

                  <p className="timeline-chart-note">
                    *Orthopedic encounter subtotals ($995 on 04/12, $470 on
                    05/08, $545 on 05/29–06/05, $1,315 on 06/12, and $875 on
                    06/26–07/28) are counted once inside the $4,200 Alder Creek
                    Orthopedics total on Ex. B-B1.
                  </p>
                </div>
              )}

              {activeTab === "specials" && (
                <div
                  id="dp3-binder-panel-specials"
                  role="tabpanel"
                  aria-labelledby="dp3-binder-tab-specials"
                >
                  <div className="dp3-bridge-summary">
                    <div className="dp3-bridge-box">
                      <span>Raw statements submitted</span>
                      <strong>$13,355</strong>
                      <small>5 providers (Exhibits A–E)</small>
                    </div>
                    <div className="dp3-bridge-box is-excl">
                      <span>Excluded charges</span>
                      <strong>-$295</strong>
                      <small>$75 missed-visit fee + $220 unsupported PT</small>
                    </div>
                    <div className="dp3-bridge-box is-verified">
                      <span>August 28 verified total</span>
                      <strong>$13,060</strong>
                      <small>Clinical notes &amp; bills matched</small>
                    </div>
                  </div>

                  {/* Desktop 5-provider specials table */}
                  <div className="dp3-table-wrap dp3-desktop-only">
                    <table className="dp3-data-table">
                      <thead>
                        <tr>
                          <th scope="col">Provider</th>
                          <th scope="col">Source exhibits</th>
                          <th scope="col">Verification status</th>
                          <th scope="col" className="dp3-amt-cell">
                            Verified
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {AUG28_SPECIALS_ROWS.map((row) => (
                          <tr
                            key={row.id}
                            id={row.id}
                            className={
                              highlightedTargetId === row.id
                                ? "is-highlighted"
                                : undefined
                            }
                          >
                            <td>
                              <strong>{row.provider}</strong>
                            </td>
                            <td>
                              <span className="dp3-exhibit-tag">
                                {row.exhibit}
                              </span>
                            </td>
                            <td>
                              {row.detail}
                              {highlightedTargetId === row.id && returnContext ? (
                                <div className="dp3-inline-return-wrap">
                                  <button
                                    type="button"
                                    className="dp3-inline-return-btn rtd-return-btn"
                                    onClick={handleReturnFromAug28Evidence}
                                  >
                                    &larr;{" "}
                                    {returnContext.returnButtonLabel ??
                                      "Back to Draft letter"}
                                  </button>
                                </div>
                              ) : null}
                            </td>
                            <td className="dp3-amt-cell">
                              <strong>{row.verified}</strong>
                            </td>
                          </tr>
                        ))}
                        <tr className="is-total-row">
                          <td colSpan={3}>
                            August 28 verified medical specials ($1,180 + $4,200
                            + $1,840 + $2,420 + $3,420)
                          </td>
                          <td className="dp3-amt-cell">$13,060</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Phone compact expandable 5-provider breakdown */}
                  <div className="dp3-mobile-list dp3-mobile-only">
                    {AUG28_SPECIALS_ROWS.map((row) => (
                      <div
                        key={row.id}
                        id={`${row.id}-mobile`}
                        className={`dp3-mobile-row${highlightedTargetId === row.id ? " is-highlighted" : ""}`}
                      >
                        <div className="dp3-mobile-row-top">
                          <strong>{row.provider}</strong>
                          <span className="dp3-mobile-row-meta">
                            {row.verified}
                          </span>
                        </div>
                        <p className="dp3-mobile-row-summary">{row.exhibit}</p>
                        <details
                          className="dp3-mobile-details"
                          open={highlightedTargetId === row.id}
                        >
                          <summary>Verification detail</summary>
                          <div className="dp3-mobile-details-body">
                            <p>{row.detail}</p>
                            {highlightedTargetId === row.id && returnContext ? (
                              <div className="dp3-inline-return-wrap">
                                <button
                                  type="button"
                                  className="dp3-inline-return-btn rtd-return-btn"
                                  onClick={handleReturnFromAug28Evidence}
                                >
                                  &larr;{" "}
                                  {returnContext.returnButtonLabel ??
                                    "Back to Draft letter"}
                                </button>
                              </div>
                            ) : null}
                          </div>
                        </details>
                      </div>
                    ))}
                    <div className="dp3-mobile-row">
                      <div className="dp3-mobile-row-top">
                        <strong>August 28 verified total (5 providers)</strong>
                        <span className="dp3-mobile-row-meta">$13,060</span>
                      </div>
                      <p className="dp3-mobile-row-summary">
                        $1,180 + $4,200 + $1,840 + $2,420 + $3,420 = $13,060
                      </p>
                    </div>
                  </div>

                  <div className="dp3-pt-evidence-box">
                    <h4>
                      Briarwood Physical Therapy calculation ($2,715 &minus; $75
                      &minus; $220 = $2,420)
                    </h4>
                    <BriarwoodPtStrip autoScrollToGap />
                    <p>
                      Ex. D-B1 submitted 13 entries totaling $2,715. The $75
                      June 18 missed-visit fee was excluded separately before
                      clinical totals ($2,640 across 12 billed visits). Eleven
                      visits matched signed daily notes (Ex. D-S1–S11 = $2,420).
                      After three follow-ups produced no signed note for the
                      July 19 visit ($220), Catena closed the request on August
                      20 under the firm&apos;s instructions.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === "exhibits" && (
                <div
                  id="dp3-binder-panel-exhibits"
                  role="tabpanel"
                  aria-labelledby="dp3-binder-tab-exhibits"
                >
                  <div id="aug28-decisions-top" className="dp3-decisions-grid">
                    <div className="dp3-decision-card is-resolved">
                      <span className="dp3-decision-kicker">
                        Resolved before handoff
                      </span>
                      <h4>Completed retrievals &amp; corrections</h4>
                      <ul>
                        <li>
                          <strong>Lindenwood Regional ED ($3,420):</strong>{" "}
                          April 9 hospital chart (Ex. E-R1–R5) and facility
                          UB-04 bill (Ex. E-B1) cleared August 27 following July
                          21 supervisor and August 25 HIM Director escalations.
                        </li>
                        <li>
                          <strong>Alder Creek Orthopedics ($4,200):</strong>{" "}
                          One-line balance summary rejected August 4 and
                          replaced August 6 with a 14-line itemized billing
                          extract matched to Ex. B-N1–N12.
                        </li>
                      </ul>
                    </div>

                    <div className="dp3-decision-card is-excluded">
                      <span className="dp3-decision-kicker">
                        Excluded charges
                      </span>
                      <h4>Separated from verified specials</h4>
                      <ul>
                        <li>
                          <strong>$75 missed-visit fee (06/18):</strong>{" "}
                          Excluded separately because no clinical treatment
                          occurred.
                        </li>
                        <li>
                          <strong>$220 undocumented visit (07/19):</strong>{" "}
                          Three follow-ups through August 19 produced no signed
                          note; request closed August 20 under firm
                          instructions. Combined $295 routed to Maya Torres
                          before disbursement; exclusion does not establish
                          client debt.
                        </li>
                      </ul>
                    </div>

                    <div className="dp3-decision-card is-firm">
                      <span className="dp3-decision-kicker">
                        Decisions with your firm
                      </span>
                      <h4>Reserved for counsel &amp; staff</h4>
                      <ul>
                        <li>
                          <strong>Valuation &amp; release:</strong> Attorney
                          sets the settlement demand amount, completes statutory
                          offer terms, makes final edits, and authorizes
                          sending.
                        </li>
                        <li>
                          <strong>Optional override &amp; liens:</strong>{" "}
                          Counsel may override the $220 exclusion at any time.
                          Health-plan subrogation itemization stays routed to
                          Maya Torres for firm lien resolution prior to
                          disbursement.
                        </li>
                      </ul>
                    </div>
                  </div>
                  {highlightedTargetId === "aug28-decisions-top" &&
                  returnContext ? (
                    <div className="dp3-inline-return-wrap">
                      <button
                        type="button"
                        className="dp3-inline-return-btn rtd-return-btn"
                        onClick={handleReturnFromAug28Evidence}
                      >
                        &larr;{" "}
                        {returnContext.returnButtonLabel ??
                          "Back to Draft letter"}
                      </button>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          </div>

          <div
            className={`binder-below-bar ${theme === "light" ? "is-light" : ""}`}
          >
            <p style={{ fontSize: "var(--text-sm)" }}>
              {pkg.draftingToolAlternative}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const selectedTrace =
    MATTER_2048_CLAIM_TRACES.find((t) => t.id === selectedClaimId) ??
    MATTER_2048_CLAIM_TRACES[0];

  const handleJumpToSource = (jump: ClaimTraceJump) => {
    setReturnContext({
      claimId: selectedTrace.id,
      contextLabel: jump.contextLabel,
    });
    setActiveTab(jump.tab);
    setHighlightedTargetId(jump.targetId);
    trackSiteEvent("binder_tab_selected", {
      tab: jump.tab,
      source: "claim_trace_jump",
      claim_id: selectedTrace.id,
    });
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(jump.targetId);
        if (el) {
          const reduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
          ).matches;
          el.scrollIntoView({
            behavior: reduced ? "auto" : "smooth",
            block: "center",
          });
        }
      });
    });
  };

  const handleReturnToClaim = () => {
    const claimId = returnContext?.claimId ?? selectedClaimId;
    setSelectedClaimId(claimId);
    setActiveTab("letter");
    setHighlightedTargetId(null);
    setReturnContext(null);
    window.requestAnimationFrame(() => {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      traceSectionRef.current?.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "start",
      });
      claimButtonRefs.current[claimId]?.focus({ preventScroll: true });
    });
  };

  const visibleChron =
    timelineMode === "exhibit"
      ? MATTER_2048_PROOF.drawerChronology.filter((c) => !c.internalOnly)
      : MATTER_2048_PROOF.drawerChronology;

  const metaColor =
    theme === "dark"
      ? "var(--status-verified-on-dark)"
      : "var(--status-verified)";

  const briarwoodLine = MATTER_2048_BINDER.lineItems.find(
    (l) => l.id === "briarwood-pt",
  );

  return (
    <div
      ref={wrapperRef}
      id={id}
      className={`binder-wrapper ${theme === "light" ? "is-light" : ""}`}
    >
      <div className="binder-screen-only">
        <div className="binder-controls">
          <div
            className="segmented-control"
            role="tablist"
            aria-label="Attorney-Ready Demand Package sections"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                ref={t.id === "letter" ? letterTabRef : undefined}
                type="button"
                role="tab"
                aria-selected={t.id === activeTab}
                  onClick={() => {
                    setActiveTab(t.id);
                    setHighlightedTargetId(null);
                    setReturnContext(null);
                    trackSiteEvent("binder_tab_selected", {
                      tab: t.id,
                      source: "records_to_demand",
                    });
                  }}
              >
                {t.label}
              </button>
            ))}
          </div>
          <span className="data-mono" style={{ color: metaColor }}>
            {MATTER_2048_BINDER.binderMeta}
          </span>
        </div>

        <div className={`binder-sheet ${theme === "light" ? "is-light" : ""}`}>
          <div className="binder-sheet-header">
            <div style={{ display: "grid", gap: "0.25rem" }}>
              <div>
                <strong>{MATTER_2048_BINDER.publicCaption}</strong>
              </div>
              <span className="muted" style={{ fontSize: "var(--text-sm)" }}>
                {MATTER_2048_BINDER.ownerLine} · {SAMPLE_TAG}
              </span>
            </div>
            <div>
              <span className="data-mono">
                {MATTER_2048_BINDER.totals.reconciledHeadline}
              </span>
            </div>
          </div>

          <div className="rtd-binder-body">
            {returnContext && activeTab !== "letter" && (
              <div className="rtd-return-bar" role="region" aria-label="Return to claim trace">
                <span>
                  Viewing source from claim trace:{" "}
                  <strong>{returnContext.contextLabel}</strong>
                </span>
                <button
                  type="button"
                  className="rtd-return-btn"
                  onClick={handleReturnToClaim}
                >
                  &larr; Back to selected claim
                </button>
              </div>
            )}

            {activeTab === "letter" && (
              <div>
                <div
                  ref={traceSectionRef}
                  className="rtd-trace-panel"
                  aria-label="Claim-to-source verification preview for Simulated Matter #2048"
                >
                  <div className="rtd-trace-head">
                    <div>
                      <span className="rtd-trace-kicker">
                        Claim-to-source trace · Aug 10 interim web draft
                      </span>
                      <h2>Select a draft claim to inspect its source and audit trail</h2>
                    </div>
                    <a
                      href="#rtd-full-outward-draft"
                      className="text-link rtd-trace-full-link"
                    >
                      Read complete Aug 10 draft ↓
                    </a>
                  </div>

                  <div className="rtd-trace-grid">
                    <div
                      className="rtd-trace-claims"
                      role="group"
                      aria-label="Selectable draft claims"
                    >
                      {MATTER_2048_CLAIM_TRACES.map((trace) => {
                        const isSelected = trace.id === selectedTrace.id;
                        return (
                          <button
                            key={trace.id}
                            ref={(node) => {
                              claimButtonRefs.current[trace.id] = node;
                            }}
                            type="button"
                            className={`rtd-claim-btn ${isSelected ? "is-selected" : ""}`}
                            aria-pressed={isSelected}
                            onClick={() => setSelectedClaimId(trace.id)}
                          >
                            <div className="rtd-claim-btn-meta">
                              <span className="rtd-claim-pill">{trace.pill}</span>
                              <span className="rtd-claim-loc">
                                {trace.draftLocation}
                              </span>
                            </div>
                            <blockquote className="rtd-claim-quote">
                              &ldquo;{trace.exactQuote}&rdquo;
                            </blockquote>
                            {trace.quoteNote && (
                              <span className="rtd-claim-subnote">
                                {trace.quoteNote}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div
                      className="rtd-trace-source"
                      aria-live="polite"
                      aria-label={`Source evidence and audit notes for ${selectedTrace.label}`}
                    >
                      <div className="rtd-evidence-card">
                        <span className="rtd-panel-kicker is-provider">
                          {selectedTrace.providerEvidence.heading}
                        </span>
                        <p className="rtd-panel-summary">
                          {selectedTrace.providerEvidence.summary}
                        </p>
                        <dl className="rtd-evidence-rows">
                          {selectedTrace.providerEvidence.rows.map((row) => (
                            <div
                              key={row.sourceId}
                              className={`rtd-evidence-row ${row.tone ? `is-${row.tone}` : ""}`}
                            >
                              <dt>{row.sourceId}</dt>
                              <dd>
                                <span className="rtd-ev-detail">{row.detail}</span>
                                <strong className="rtd-ev-amt">{row.amount}</strong>
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>

                      <div className="rtd-audit-card">
                        <span className="rtd-panel-kicker is-audit">
                          {selectedTrace.catenaAnalysis.heading}
                        </span>
                        <p className="rtd-audit-math">
                          {selectedTrace.catenaAnalysis.mathLine}
                        </p>
                        <ul className="rtd-audit-points">
                          <li>{selectedTrace.catenaAnalysis.interimStatus}</li>
                          <li>{selectedTrace.catenaAnalysis.laterStatus}</li>
                          <li>{selectedTrace.catenaAnalysis.firmFollowUp}</li>
                        </ul>
                      </div>

                      <div className="rtd-jump-row">
                        {selectedTrace.jumps.map((jump) => (
                          <button
                            key={jump.targetId}
                            type="button"
                            className="rtd-jump-btn"
                            onClick={() => handleJumpToSource(jump)}
                          >
                            {jump.label} &rarr;
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div id="rtd-full-outward-draft" className="rtd-full-draft-wrap">
                  <DraftDemandLetterView showPartBanner subheadingAs="h3" />
                </div>
              </div>
            )}

            {activeTab === "chronology" && (
              <div>
                <div className="chronology-toolbar">
                  <span className="proof-meta-inline">
                    Aug 10 interim timeline · {MATTER_2048_PROOF.totals.verified}{" "}
                    verified (4 providers)
                  </span>
                  <div
                    className="segmented-toggle"
                    role="group"
                    aria-label="Chronology audience view"
                  >
                    <button
                      type="button"
                      className={`seg-btn ${timelineMode === "attorney" ? "is-active" : ""}`}
                      onClick={() => {
                        setTimelineMode("attorney");
                        trackSiteEvent("timeline_view_toggled", {
                          mode: "attorney",
                          source: "records_to_demand",
                        });
                      }}
                    >
                      Attorney Readiness View
                    </button>
                    <button
                      type="button"
                      className={`seg-btn ${timelineMode === "exhibit" ? "is-active" : ""}`}
                      onClick={() => {
                        setTimelineMode("exhibit");
                        trackSiteEvent("timeline_view_toggled", {
                          mode: "exhibit",
                          source: "records_to_demand",
                        });
                      }}
                    >
                      Adjuster Exhibit View
                    </button>
                  </div>
                </div>

                <TreatmentTimelineChart active />

                <div className="chronology-list">
                  {visibleChron.map((row) => (
                    <div
                      key={row.id}
                      className={`chron-row ${row.internalOnly ? "chron-internal" : ""}`}
                    >
                      <span>{row.date}</span>
                      <div>
                        <strong>{row.title}</strong>
                        <p>{row.detail}</p>
                      </div>
                      {row.internalOnly ? (
                        <span>{row.amount}</span>
                      ) : (
                        <strong>{row.amount}</strong>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "specials" && (
              <SpecialsAuditBridge
                showPartBanner
                highlightedId={highlightedTargetId}
              />
            )}

            {activeTab === "exhibits" && (
              <div>
                <div className="part-banner part-banner-internal">
                  <strong>
                    Part II · Gaps &amp; Dispositions · Internal audit notes ·
                    not for sending
                  </strong>
                  <span>Aug 10 Interim</span>
                </div>

                <div className="gap-cards">
                  <div
                    id="gap-bv07"
                    className={`gap-card highlightable-row ${highlightedTargetId === "gap-bv07" ? "is-highlighted" : ""}`}
                  >
                    <strong>
                      Gap 01 · Briarwood PT #BV-07 ($220.00 held out on 07/19)
                    </strong>
                    <BriarwoodPtStrip autoScrollToGap />
                    <p>
                      Raw ledger (Ex. D-B1) totaled $2,715.00. Catena excluded
                      the $75.00 missed-visit admin fee (06/18 ADMIN-NS),
                      verified 11 signed daily SOAP notes (Ex. D-S1 to S11 =
                      $2,420.00), and held out $220.00 (07/19 CPT 97110 x 2)
                      while pursuing the missing signed note opened August 5.
                    </p>
                    <p>
                      <strong>Aug 10 Status &amp; Policy Path:</strong> Held
                      outside {MATTER_2048_PROOF.totals.verified} interim
                      specials while follow-ups run. In the completed August 28
                      sample PDF, three follow-ups exhaust August 19 and Catena
                      closes the exclusion under Firm Policy Card on August 20,
                      routing the combined $295.00 question to Maya Torres
                      (excluded charges do not establish client debt; counsel
                      override remains optional).
                    </p>
                  </div>

                  <div className="gap-card">
                    <strong>
                      Gap 02 · Lindenwood Regional ED Chart &amp; UB-04 (Ex. E ·
                      Open Aug 10)
                    </strong>
                    <p>
                      Retrieval remains open on the August 10 interim draft (
                      {MATTER_2048_PROOF.totals.verified}) while HIM supervisor
                      follow-ups continue. In the on-demand August 28 sample
                      PDF, HIM Director escalation unlocks Ex. E-R1 to R5 and
                      UB-04 Ex. E-B1 ($3,420.00) on August 27, bringing verified
                      specials to {MATTER_2048_PROOF.aug28.verifiedFinal}.
                    </p>
                  </div>

                  <div className="gap-card">
                    <strong>
                      Disbursement · Health-Plan Subrogation Itemization
                    </strong>
                    <p>
                      Preliminary notice logged and routed to Maya Torres for
                      lien verification and resolution prior to settlement
                      disbursement (reserved strictly to the firm).
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "scope" && <ScopeBoundariesView />}
          </div>
        </div>

        <div
          className={`binder-below-bar ${theme === "light" ? "is-light" : ""}`}
        >
          <p style={{ fontSize: "var(--text-sm)" }}>
            {pkg.draftingToolAlternative}
          </p>
          {showPrintAction && (
            <button
              type="button"
              className="btn-secondary no-print"
              onClick={() => {
                trackSiteEvent("brief_printed");
                window.print();
              }}
            >
              Print this brief
            </button>
          )}
        </div>
      </div>

      {/* Complete Printable Matter #2048 Brief (Screen-hidden, printed in @media print) */}
      {showPrintAction && (
        <div className="print-only-binder-sections" aria-hidden="true">
          <div className="print-block">
            <div className="print-masthead">
              <strong>{COMMERCIAL.contractingParty}</strong> ·
              https://www.catenaos.com · {CONTACT_EMAIL}
            </div>
            <p className="data-mono print-sim-banner">{SAMPLE_TAG}</p>
            <h2 className="print-brief-title">
              Sample Matter #2048 · August 10 Interim Draft &amp; Internal Audit
              Brief
            </h2>
            <p>{MATTER_2048_BINDER.publicCaption}</p>
            <p className="data-mono" style={{ marginTop: "0.4rem" }}>
              {MATTER_2048_BINDER.ownerLine} ·{" "}
              {MATTER_2048_BINDER.totals.reconciledHeadline}
            </p>
          </div>

          <div className="print-block">
            <h3>Part I · August 10 Interim Draft Letter (Outward)</h3>
            <p className="data-mono">
              {MATTER_2048_PROOF.outwardLetter.firmName} ·{" "}
              {MATTER_2048_PROOF.outwardLetter.reLine}
            </p>
            {MATTER_2048_PROOF.outwardLetter.sections.map((section) => (
              <p key={section.heading} style={{ marginTop: "0.5rem" }}>
                <strong>{section.heading}</strong> {section.body}
              </p>
            ))}
            <p style={{ marginTop: "0.5rem" }}>
              <strong>
                {MATTER_2048_PROOF.outwardLetter.counselReviewBox.heading}:
              </strong>{" "}
              {MATTER_2048_PROOF.outwardLetter.counselReviewBox.detail}
            </p>
          </div>

          <div className="print-block">
            <h3>
              Part II · Page-Cited Medical Chronology (April 9 to July 28 · Aug
              10 Interim)
            </h3>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Provider</th>
                  <th>Clinical Event &amp; Audit Note</th>
                  <th>Service $</th>
                  <th>Cum. Verified</th>
                  <th>Source ID</th>
                </tr>
              </thead>
              <tbody>
                {MATTER_2048_BINDER.chronology.map((c) => (
                  <tr key={c.id}>
                    <td className="data-mono">{c.date}</td>
                    <td>{c.provider}</td>
                    <td>{c.event}</td>
                    <td className="data-mono">{c.serviceFormatted}</td>
                    <td className="data-mono">
                      {c.cumulativeVerifiedFormatted}
                    </td>
                    <td className="data-mono">{c.citation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="print-block print-keep-together">
            <h3>
              Part III · Specials &amp; Bill-to-Visit Reconciliation (Aug 10
              Interim)
            </h3>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>Provider (Exhibit)</th>
                  <th>Raw</th>
                  <th>Admin</th>
                  <th>Clinical</th>
                  <th>Held Out</th>
                  <th>Verified $</th>
                  <th>Source Citation</th>
                </tr>
              </thead>
              <tbody>
                {MATTER_2048_BINDER.lineItems.map((line) => (
                  <tr key={line.id}>
                    <td>
                      {line.provider} ({line.exhibitCode})
                    </td>
                    <td className="data-mono">{line.rawAmount}</td>
                    <td className="data-mono">{line.adminAmount}</td>
                    <td className="data-mono">{line.amount}</td>
                    <td className="data-mono">
                      {line.pendingCents > 0
                        ? `-${line.pendingAmount}`
                        : "$0.00"}
                    </td>
                    <td className="data-mono">{line.verifiedAmount}</td>
                    <td className="data-mono">{line.citation}</td>
                  </tr>
                ))}
                <tr>
                  <td>
                    <strong>TOTAL (AUG 10 INTERIM)</strong>
                  </td>
                  <td className="data-mono">
                    <strong>{MATTER_2048_BINDER.totals.raw}</strong>
                  </td>
                  <td className="data-mono">
                    <strong>-{MATTER_2048_BINDER.totals.adminExcl}</strong>
                  </td>
                  <td className="data-mono">
                    <strong>{MATTER_2048_BINDER.totals.billed}</strong>
                  </td>
                  <td className="data-mono">
                    <strong>-{MATTER_2048_BINDER.totals.pending}</strong>
                  </td>
                  <td className="data-mono">
                    <strong>{MATTER_2048_BINDER.totals.verified}</strong>
                  </td>
                  <td className="data-mono">Lindenwood ED pending ($0.00)</td>
                </tr>
              </tbody>
            </table>
          </div>

          {briarwoodLine?.supportingBill.ledgerExcerpt && (
            <div className="print-block">
              <h3>Briarwood PT Ledger Excerpt (Ex. D-B1 · #BV-07)</h3>
              <table className="editorial-table">
                <thead>
                  <tr>
                    <th>DOS</th>
                    <th>CPT / Code</th>
                    <th>Description</th>
                    <th>Billed</th>
                    <th>Audit Note</th>
                  </tr>
                </thead>
                <tbody>
                  {briarwoodLine.supportingBill.ledgerExcerpt.map((row) => (
                    <tr key={`${row.dos}-${row.code}`}>
                      <td className="data-mono">{row.dos}</td>
                      <td className="data-mono">{row.code}</td>
                      <td>{row.description}</td>
                      <td className="data-mono">{row.billed}</td>
                      <td>{row.noteStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="print-block print-keep-together">
            <h3>Part IV · Exhibits Index &amp; Explicit Gaps (As of August 10)</h3>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>Exhibit</th>
                  <th>Document &amp; Contents</th>
                  <th>Reference IDs</th>
                  <th>Aug 10 Status</th>
                </tr>
              </thead>
              <tbody>
                {MATTER_2048_BINDER.exhibits.map((ex) => (
                  <tr key={ex.code}>
                    <td className="data-mono">{ex.code}</td>
                    <td>{ex.title}</td>
                    <td className="data-mono">{ex.pages}</td>
                    <td className="data-mono">{ex.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {MATTER_2048_BINDER.gaps.map((g) => (
              <p key={g.code} style={{ marginTop: "0.45rem" }}>
                <strong>
                  {g.code} · {g.title}:
                </strong>{" "}
                {g.action}
              </p>
            ))}
          </div>
        </div>
      )}

      {showBoundaryStrip && (
        <div className="deliverable-boundary-strip no-print">
          <div className="boundary-col">
            <h3>
              {showPriceLabel
                ? pkg.includedHeadline
                : "Included in the core pre-lit lane"}
            </h3>
            <ul className="deliverable-component-list">
              {pkg.components.map((comp) => (
                <li key={comp.title}>
                  <strong className="boundary-item-title">{comp.title}:</strong>{" "}
                  <span className="muted">{comp.detail}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="boundary-col">
            <h3>{pkg.attorneyStoppingLineHeadline}</h3>
            <p className="stopping-line-quote">{pkg.attorneyStoppingLine}</p>
            <p
              className="muted"
              style={{ marginTop: "0.85rem", fontSize: "var(--text-sm)" }}
            >
              Every demand draft, chronology entry, and specials ledger arrives
              staged with verified page citations so your attorney exercises sole
              legal judgment.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
