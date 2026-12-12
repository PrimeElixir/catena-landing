"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MATTER_2048_PROOF } from "@/data/sample-matters";
import { trackSiteEvent } from "@/lib/posthog";
import { BriarwoodPtStrip } from "./BriarwoodPtStrip";
import { DraftDemandLetterView } from "./DraftDemandLetterView";
import { ScopeBoundariesView } from "./ScopeBoundariesView";
import { SpecialsAuditBridge } from "./SpecialsAuditBridge";
import { TreatmentTimelineChart } from "./TreatmentTimelineChart";
import { useDialogFocusTrap } from "./useDialogFocusTrap";

export type ProofDrawerTab =
  | "demand"
  | "chronology"
  | "audit"
  | "gaps"
  | "scope";

const PROOF_TABS: ReadonlyArray<{ id: ProofDrawerTab; label: string }> = [
  { id: "demand", label: "Letter" },
  { id: "chronology", label: "Chronology" },
  { id: "audit", label: "Specials" },
  { id: "gaps", label: "Gaps" },
  { id: "scope", label: "Scope" },
];

interface ProofDrawerProps {
  open: boolean;
  activeTab: ProofDrawerTab;
  focusTargetId: string | null;
  onSelectTab: (tab: ProofDrawerTab) => void;
  onClose: () => void;
}

export function ProofDrawer({
  open,
  activeTab,
  focusTargetId,
  onSelectTab,
  onClose,
}: ProofDrawerProps) {
  const dialogRef = useRef<HTMLElement | null>(null);
  const [chronView, setChronView] = useState<"attorney" | "adjuster">(
    "attorney",
  );

  useDialogFocusTrap(open, dialogRef, onClose);

  useEffect(() => {
    if (!open || !focusTargetId) return;
    const raf = window.requestAnimationFrame(() => {
      const target = document.getElementById(focusTargetId);
      if (target) {
        const reduced =
          window.matchMedia &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({
          behavior: reduced ? "auto" : "smooth",
          block: "center",
        });
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [open, activeTab, focusTargetId]);

  if (!open) return null;

  const visibleChronology =
    chronView === "adjuster"
      ? MATTER_2048_PROOF.drawerChronology.filter((row) => !row.internalOnly)
      : MATTER_2048_PROOF.drawerChronology;

  return (
    <div
      className="modal-backdrop"
      id="proof-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        ref={dialogRef}
        className="drawer drawer-wide"
        id="proof-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="proof-drawer-title"
      >
        <div className="drawer-header">
          <div>
            <div className="drawer-kicker">
              Sample Matter #2048 · Simulated (Aug 10 interim)
            </div>
            <h3 id="proof-drawer-title">Interim Draft Package</h3>
          </div>
          <button
            type="button"
            className="drawer-close"
            onClick={onClose}
            aria-label="Close proof drawer"
          >
            &times;
          </button>
        </div>

        <div
          className="drawer-tabs"
          role="tablist"
          aria-label="Demand package binder views"
        >
          {PROOF_TABS.map((tab) => {
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                className={`drawer-tab ${active ? "is-active" : ""}`}
                role="tab"
                aria-selected={active}
                onClick={() => {
                  onSelectTab(tab.id);
                  trackSiteEvent("binder_tab_selected", {
                    tab: tab.id,
                    source: "proof_drawer",
                  });
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="drawer-body">
          {activeTab === "demand" && (
            <DraftDemandLetterView
              highlightedId={focusTargetId}
              showPartBanner
            />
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
                    className={`seg-btn ${chronView === "attorney" ? "is-active" : ""}`}
                    onClick={() => {
                      setChronView("attorney");
                      trackSiteEvent("timeline_view_toggled", {
                        mode: "attorney",
                        source: "proof_drawer",
                      });
                    }}
                  >
                    Attorney Readiness View
                  </button>
                  <button
                    type="button"
                    className={`seg-btn ${chronView === "adjuster" ? "is-active" : ""}`}
                    onClick={() => {
                      setChronView("adjuster");
                      trackSiteEvent("timeline_view_toggled", {
                        mode: "exhibit",
                        source: "proof_drawer",
                      });
                    }}
                  >
                    Adjuster Exhibit View
                  </button>
                </div>
              </div>

              <TreatmentTimelineChart active />

              <div className="chronology-list">
                {visibleChronology.map((row) => (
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

          {activeTab === "audit" && (
            <SpecialsAuditBridge
              highlightedId={focusTargetId}
              showPartBanner
            />
          )}

          {activeTab === "gaps" && (
            <div>
              <div className="part-banner part-banner-internal">
                <strong>
                  Part II · Gaps &amp; Dispositions · Internal audit notes · not
                  for sending
                </strong>
                <span>Aug 10 Interim</span>
              </div>

              <div className="gap-cards">
                <div
                  id="gap-bv07"
                  className={`gap-card highlightable-row ${focusTargetId === "gap-bv07" ? "is-highlighted" : ""}`}
                >
                  <strong>
                    Gap 01 · Briarwood PT #BV-07 ($220.00 held out on 07/19)
                  </strong>

                  <BriarwoodPtStrip autoScrollToGap />

                  <p>
                    Raw ledger (Ex. D-B1) totaled $2,715.00. Catena excluded the
                    $75.00 missed-visit admin fee (06/18 ADMIN-NS), verified 11
                    signed daily SOAP notes (Ex. D-S1 to S11 = $2,420.00), and
                    held out $220.00 (07/19 CPT 97110 x 2) while pursuing the
                    missing signed note opened August 5.
                  </p>
                  <p>
                    <strong>Aug 10 Status &amp; Policy Path:</strong> Held
                    outside {MATTER_2048_PROOF.totals.verified} interim specials
                    while follow-ups run. In the completed August 28 sample PDF,
                    three follow-ups exhaust August 19 and Catena closes the
                    exclusion under the Firm Policy Card on August 20, routing
                    the combined $295.00 balance to Maya Torres to confirm with
                    the provider before disbursement; holding a charge out of
                    specials is an audit step, not a legal determination of
                    client debt (counsel override optional).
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
                    follow-ups continue. In the on-demand August 28 sample PDF,
                    HIM Director escalation unlocks Ex. E-R1 to R5 and UB-04 Ex.
                    E-B1 ($3,420.00) on August 27, bringing verified specials to{" "}
                    {MATTER_2048_PROOF.aug28.verifiedFinal}.
                  </p>
                </div>

                <div className="gap-card">
                  <strong>
                    Disbursement · Health-Plan Subrogation Itemization
                  </strong>
                  <p>
                    Preliminary notice logged and routed to Maya Torres for lien
                    verification and resolution prior to settlement disbursement
                    (reserved strictly to the firm).
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "scope" && <ScopeBoundariesView />}
        </div>

        <div className="drawer-footer">
          <div className="drawer-footer-links">
            <Link
              className="text-link drawer-brief-link"
              href="/records-to-demand"
              onClick={() => {
                trackSiteEvent("brief_inspection_clicked", {
                  cta: "drawer_open_brief",
                });
                onClose();
              }}
            >
              Open printable brief
            </Link>
            <Link
              className="text-link"
              href="/records-to-demand#request-sample-pdf"
              onClick={() => {
                trackSiteEvent("brief_inspection_clicked", {
                  cta: "drawer_sample_pdf",
                });
                onClose();
              }}
            >
              Request sample PDF
            </Link>
          </div>
          <Link
            className="btn-primary btn-primary-sm"
            href="/conversation?intent=walkthrough"
            onClick={() => {
              trackSiteEvent("walkthrough_cta_clicked", {
                cta: "drawer_walkthrough",
              });
              onClose();
            }}
          >
            Book a walkthrough
          </Link>
        </div>
      </aside>
    </div>
  );
}
