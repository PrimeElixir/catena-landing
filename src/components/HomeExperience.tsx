"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BillTrailSequence } from "@/components/BillTrailSequence";
import { ClientCheckinPhone } from "@/components/ClientCheckinPhone";
import { MorningGlance } from "@/components/MorningGlance";
import {
  ProofDrawer,
  type ProofDrawerTab,
} from "@/components/proof/ProofDrawer";
import { WalkthroughModal } from "@/components/proof/WalkthroughModal";
import { HOMEPAGE_FAQS } from "@/data/homepage";
import {
  HIRING_CARD_FILES,
  MATTER_2048_PROOF,
  MATTER_2048_TOTALS,
} from "@/data/sample-matters";
import { trackSiteEvent } from "@/lib/posthog";

function PlayTriangleIcon() {
  return (
    <svg
      className="play-inline-icon"
      width="11"
      height="11"
      viewBox="0 0 12 12"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M2.5 1.75L10.25 6L2.5 10.25V1.75Z" />
    </svg>
  );
}

function ScopeFolderIcon() {
  return (
    <svg
      className="scope-stage-svg"
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.5 8.5C3.5 7.4 4.4 6.5 5.5 6.5H10.6L12.6 8.5H22.5C23.6 8.5 24.5 9.4 24.5 10.5V20.5C24.5 21.6 23.6 22.5 22.5 22.5H5.5C4.4 22.5 3.5 21.6 3.5 20.5V8.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 13H14.5M8.5 16.5H12.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M15.8 16.4L17.6 18.2L21 14.3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ScopeCalendarIcon() {
  return (
    <svg
      className="scope-stage-svg"
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="4"
        y="6.5"
        width="20"
        height="17"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M9 4.5V8M19 4.5V8M4 11.5H24"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="9.5" cy="16" r="1.6" fill="currentColor" />
      <circle cx="14" cy="16" r="1.6" fill="currentColor" />
      <circle
        cx="18.5"
        cy="16"
        r="1.8"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M9.5 19.75H14.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ScopeLedgerCheckIcon() {
  return (
    <svg
      className="scope-stage-svg"
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="3.5"
        y="5.5"
        width="10.5"
        height="17"
        rx="1.8"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="15.5"
        y="5.5"
        width="9"
        height="17"
        rx="1.8"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M6.2 10.2L7.5 11.5L9.8 9M6.2 14.7L7.5 16L9.8 13.5M6.2 19H11.2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18 10.5H22M18 14.5H22M18 18.5H20.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ScopeDraftExhibitIcon() {
  return (
    <svg
      className="scope-stage-svg"
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="4"
        y="5"
        width="12.5"
        height="18"
        rx="1.8"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M7 9.5H13.5M7 13H13.5M7 16.5H11"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M13 16.5H18.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M19 8.5H22.2C23.2 8.5 24 9.3 24 10.3V21.2C24 22.2 23.2 23 22.2 23H18.5V10.5H21.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M18.5 10.5V7.8C18.5 7.1 19.1 6.5 19.8 6.5H21.8C22.5 6.5 23 7.1 23 7.8V8.5"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  );
}

function ScopeScalesIcon() {
  return (
    <svg
      className="scope-stage-svg"
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14 5.5V22.5M9.5 22.5H18.5M6.5 9H21.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M7.5 9L4.8 15.5H10.2L7.5 9ZM20.5 9L17.8 15.5H23.2L20.5 9Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M4.8 15.5C5.2 17.2 6.3 18 7.5 18C8.7 18 9.8 17.2 10.2 15.5M17.8 15.5C18.2 17.2 19.3 18 20.5 18C21.7 18 22.8 17.2 23.2 15.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HomeExperience() {
  const [proofOpen, setProofOpen] = useState(false);
  const [proofTab, setProofTab] = useState<ProofDrawerTab>("demand");
  const [proofFocusId, setProofFocusId] = useState<string | null>(null);
  const [walkthroughOpen, setWalkthroughOpen] = useState(false);
  const [phonePlayTrigger, setPhonePlayTrigger] = useState(0);
  const [rolesRevealState, setRolesRevealState] = useState<
    "idle" | "ready" | "revealed"
  >("idle");
  const checkinDetailsRef = useRef<HTMLDetailsElement | null>(null);
  const rolesGridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const gridEl = rolesGridRef.current;
    if (!gridEl || typeof IntersectionObserver === "undefined") return;
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const rect = gridEl.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      return;
    }
    setRolesRevealState("ready");
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRolesRevealState("revealed");
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "0px 0px -10px 0px" },
    );
    observer.observe(gridEl);
    return () => observer.disconnect();
  }, []);

  const openProof = (
    tab: ProofDrawerTab,
    focusTarget: string | null = null,
    ctaSource = "home_proof",
  ) => {
    setProofTab(tab);
    setProofFocusId(focusTarget);
    setProofOpen(true);
    trackSiteEvent("binder_tab_selected", { tab, source: ctaSource });
  };

  return (
    <>
      <main id="main-content" tabIndex={-1}>
        {/* SCREEN 1: HERO + LIVING MORNING GLANCE */}
        <section className="home-hero" id="top">
          <div className="hero-wash" aria-hidden="true" />
          <div className="container hero-header-v2">
            <p className="hero-category">
              Managed pre-litigation operations for plaintiff injury firms
            </p>
            <h1>
              <span className="h1-line">Your pre-lit files keep moving.</span>{" "}
              <span className="h1-line">
                Only the decisions reach your desk.
              </span>
            </h1>
            <p className="hero-sub-v2">
              Catena follows up on treatment, tracks down missing records and
              itemized bills, and prepares a draft demand with citations for
              your attorney. You can start earlier with optional case
              assessment.
            </p>
            <div className="hero-cta-row">
              <Link
                className="btn-primary"
                href="/conversation?intent=walkthrough"
                data-cta="hero_walkthrough"
                onClick={() =>
                  trackSiteEvent("walkthrough_cta_clicked", {
                    cta: "hero_walkthrough",
                  })
                }
              >
                Book a 15-minute walkthrough
              </Link>
              <div className="hero-secondary-links">
                <Link
                  className="text-link"
                  href="/records-to-demand"
                  data-cta="hero_inspect_sample"
                  onClick={() =>
                    trackSiteEvent("brief_inspection_clicked", {
                      cta: "hero_inspect_sample",
                    })
                  }
                >
                  Inspect a sample demand
                </Link>
                <span className="hero-link-sep" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  className="text-action hero-video-link"
                  onClick={() => {
                    setWalkthroughOpen(true);
                    trackSiteEvent("demo_cta_clicked", {
                      cta: "hero_watch_monday",
                    });
                  }}
                >
                  <PlayTriangleIcon />
                  <span>Watch the 3-minute overview</span>
                </button>
              </div>
            </div>
            <p className="hero-hiring-shortcut">
              <Link className="hero-quiet-link" href="/hiring">
                Hiring a paralegal? See how Catena carries five files while you
                recruit →
              </Link>
            </p>
            <p className="hero-reassurance">
              Your paralegals keep the client relationships. Your attorneys keep
              legal judgment. No one from Catena ever calls your clients.
            </p>
          </div>

          <div className="container stage-shell">
            <MorningGlance />
          </div>

          <div className="container coexistence-band">
            <p className="coexist-statement">
              <strong>
                Keep your case management system and your paralegals.
              </strong>{" "}
              <Link className="text-link" href="/coexistence">
                See how Catena fits into your existing workflow →
              </Link>
            </p>
          </div>
        </section>

        {/* SCREEN 2: $4,200 BILL-TO-DRAFT PROOF + COMBINED SCOPE & OWNERSHIP + #2048 ACCORDIONS */}
        <section className="section-dark sequence-section" id="bill-to-draft">
          <div className="container">
            <div className="section-intro-dark section-intro-wide">
              <h2>
                The provider sent a balance. Who goes back for the itemized
                bill?
              </h2>
              <p>
                Sample Matter #2048 (Simulated). Follow Alder Creek Orthopedics
                through three states, or click any panel to inspect the source.
              </p>
            </div>

            <BillTrailSequence onOpenProof={openProof} />

            <div className="slice-intro">
              <h3>
                Your paralegals keep the case. Catena owns the follow-through.
              </h3>
              <p>
                From optional case assessment through an attorney-ready demand,
                Catena carries the work under your firm&apos;s rules. Your
                attorneys retain legal judgment. Your team handles every client
                call.{" "}
                <Link className="text-link-light" href="/founding-firms">
                  View founding program scope
                </Link>
              </p>
            </div>

            <div
              className="scope-groups"
              aria-label="Full Catena pre-litigation operating scope and firm ownership"
            >
              <div className="scope-group-catena">
                <div className="scope-group-label">Catena carries</div>
                <ol className="scope-group-stages scope-group-stages-4">
                  <li className="scope-stage-item">
                    <div className="scope-stage-icon scope-stage-icon-catena">
                      <ScopeFolderIcon />
                    </div>
                    <div className="scope-stage-text">
                      <h4 className="scope-stage-heading">
                        <span>Case Assessment</span>
                        <span className="scope-optional-tag">Optional</span>
                      </h4>
                      <p>
                        Crash reports, coverage checks and intake readiness.
                      </p>
                    </div>
                  </li>
                  <li className="scope-stage-item">
                    <div className="scope-stage-icon scope-stage-icon-catena">
                      <ScopeCalendarIcon />
                    </div>
                    <div className="scope-stage-text">
                      <h4>Claim Opening &amp; Treatment</h4>
                      <p>
                        Claim opening, treatment check-ins and gap tracking.
                      </p>
                    </div>
                  </li>
                  <li className="scope-stage-item">
                    <div className="scope-stage-icon scope-stage-icon-catena">
                      <ScopeLedgerCheckIcon />
                    </div>
                    <div className="scope-stage-text">
                      <h4>Records &amp; Bill Verification</h4>
                      <p>
                        Provider follow-up, itemized bills and verified charges.
                      </p>
                    </div>
                  </li>
                  <li className="scope-stage-item">
                    <div className="scope-stage-icon scope-stage-icon-catena">
                      <ScopeDraftExhibitIcon />
                    </div>
                    <div className="scope-stage-text">
                      <h4>Attorney-Ready Demand</h4>
                      <p>
                        Cited draft, chronology, reconciled bills and exhibits.
                      </p>
                    </div>
                  </li>
                </ol>
              </div>

              <div className="scope-group-firm">
                <div className="scope-group-label scope-group-label-firm">
                  Your firm exclusively
                </div>
                <ol className="scope-group-stages" start={5}>
                  <li className="scope-stage-item">
                    <div className="scope-stage-icon scope-stage-icon-firm">
                      <ScopeScalesIcon />
                    </div>
                    <div className="scope-stage-text">
                      <h4>Valuation, Liens &amp; Settlement</h4>
                      <p>
                        Client calls, legal advice, valuation, negotiation, lien
                        resolution and sign-off.
                      </p>
                    </div>
                  </li>
                </ol>
              </div>
            </div>

            {/* Native <details name="matter-lane"> Disclosures (Closed by Default, JS-Off Safe) */}
            <div className="lifecycle-band">
              <div className="lifecycle-bar">
                <h3 className="lifecycle-subhead">
                  Inspect more on Sample Matter #2048 (Simulated)
                </h3>
                <button
                  type="button"
                  className="text-link-light"
                  onClick={() => openProof("scope", null, "home_scope_trigger")}
                >
                  Open full Scope &amp; Boundaries
                </button>
              </div>

              <div className="lane-details-list">
                <details
                  ref={checkinDetailsRef}
                  className="lane-detail"
                  id="client-checkin-detail"
                  name="matter-lane"
                  onToggle={(event) => {
                    const isOpen = (event.currentTarget as HTMLDetailsElement)
                      .open;
                    if (isOpen) {
                      setPhonePlayTrigger((n) => n + 1);
                    } else {
                      setPhonePlayTrigger(0);
                    }
                  }}
                >
                  <summary>
                    <span>Client check-ins: 0 calls placed by Catena</span>
                    <span className="lane-summary-hint">
                      4-step zero-PHI flow
                    </span>
                  </summary>
                  <div className="lane-detail-body">
                    <ClientCheckinPhone
                      playTrigger={phonePlayTrigger}
                      theme="dark"
                    />
                  </div>
                </details>

                <details
                  className="lane-detail"
                  id="dated-audit-detail"
                  name="matter-lane"
                >
                  <summary>
                    <span>
                      Dated audit &amp; $220 PT hold ($9,640 Aug 10 to $13,060
                      Aug 28)
                    </span>
                    <span className="lane-summary-hint">
                      Dated reconciliation
                    </span>
                  </summary>
                  <div className="lane-detail-body">
                    <div
                      className="audit-doc-sheet"
                      aria-label="Simulated Specials Reconciliation Sheet for Matter #2048"
                    >
                      <div className="audit-doc-head">
                        <div>
                          <strong>
                            Specials Reconciliation Sheet · Matter #2048
                          </strong>
                          <span>Mercer &amp; Thorne Injury Law (Simulated)</span>
                        </div>
                        <span className="audit-doc-period">
                          Aug 10 Interim to Aug 28 Revised
                        </span>
                      </div>

                      <div className="audit-doc-rows">
                        <div className="audit-doc-row">
                          <div className="audit-doc-item">
                            <span className="audit-doc-date">06/18</span>
                            <div>
                              <strong>
                                Briarwood PT missed-visit admin fee (ADMIN-NS)
                              </strong>
                              <span>
                                Non-clinical fee excluded before totaling
                              </span>
                            </div>
                          </div>
                          <div className="audit-doc-amt audit-doc-amt-struck">
                            <strong>{MATTER_2048_PROOF.totals.adminExcl}</strong>
                            <span>Excluded</span>
                          </div>
                        </div>

                        <div className="audit-doc-row audit-doc-row-hold">
                          <div className="audit-doc-item">
                            <span className="audit-doc-date">07/19</span>
                            <div>
                              <strong>
                                Briarwood PT visit (#BV-07, missing signed note)
                              </strong>
                              <span>
                                Held out Aug 10 · closed under firm policy Aug
                                20
                              </span>
                            </div>
                          </div>
                          <div className="audit-doc-amt audit-doc-amt-coral">
                            <strong>{MATTER_2048_PROOF.totals.pending}</strong>
                            <span>Held out</span>
                          </div>
                        </div>
                      </div>

                      <div className="audit-doc-totals">
                        <div className="audit-total-block">
                          <span className="audit-total-label">
                            Aug 10 interim verified
                          </span>
                          <strong>{MATTER_2048_PROOF.totals.verified}</strong>
                          <span className="audit-total-sub">
                            4 providers verified · ED pending
                          </span>
                        </div>
                        <div className="audit-total-block audit-total-block-final">
                          <span className="audit-total-label">
                            Aug 28 revised package
                          </span>
                          <strong>
                            {MATTER_2048_PROOF.aug28.verifiedFinal}
                          </strong>
                          <span className="audit-total-sub">
                            {MATTER_2048_PROOF.aug28.edFinal} Lindenwood
                            Regional ED verified (Ex. E-B1)
                          </span>
                        </div>
                      </div>

                      <div className="audit-doc-foot">
                        <span>Figures matched to signed clinical records.</span>
                        <button
                          type="button"
                          className="text-action"
                          onClick={() =>
                            openProof(
                              "gaps",
                              "gap-bv07",
                              "home_reconciliation_trace",
                            )
                          }
                        >
                          Trace the $220 PT charge
                        </button>
                      </div>
                    </div>
                  </div>
                </details>

                <details className="lane-detail" name="matter-lane">
                  <summary>
                    <span>Firm format or your own drafting tool</span>
                    <span className="lane-summary-hint">No tool lock-in</span>
                  </summary>
                  <div className="lane-detail-body">
                    <div className="boundary-split-visual">
                      <div className="boundary-col">
                        <div className="boundary-col-title">
                          Complete draft in your firm&apos;s format
                        </div>
                        <p className="panel-copy">
                          Receive a ready-to-review draft demand letter with
                          page-cited medical chronology, reconciled specials
                          table, numbered exhibits, and explicit gaps list, with
                          the demand figure held for counsel.
                        </p>
                      </div>
                      <div className="boundary-col boundary-col-firm">
                        <div className="boundary-col-title">
                          Using your own drafting tool?
                        </div>
                        <p className="panel-copy">
                          Receive the same verified evidence packet, reconciled
                          CMS-1500 and UB-04 totals, page-cited chronology, and
                          exhibit index returned in your firm&apos;s folder
                          structure so your team drafts where it prefers.
                        </p>
                      </div>
                    </div>
                    <div className="scene-action-row">
                      <button
                        type="button"
                        className="btn-ghost-light"
                        onClick={() =>
                          openProof(
                            "chronology",
                            null,
                            "home_inspect_chronology",
                          )
                        }
                      >
                        Inspect chronology (Attorney &amp; Adjuster views)
                      </button>
                    </div>
                  </div>
                </details>
              </div>
            </div>
          </div>
        </section>

        {/* BAND 3: MULTI-ROLE VALUE GRID (ALL 4 BUYER PERSONAS) */}
        <section className="section-light roles-section" id="roles">
          <div className="container">
            <div className="section-intro">
              <h2>Start from where you sit.</h2>
              <p>
                Pick the view that matches your role, then inspect the sample
                proof or governance brief without booking a meeting first.
              </p>
            </div>

            <div
              ref={rolesGridRef}
              className={`roles-grid-4${
                rolesRevealState === "ready"
                  ? " is-reveal-ready"
                  : rolesRevealState === "revealed"
                    ? " is-revealed"
                    : ""
              }`}
            >
              {/* 1. Managing Partners & Attorneys */}
              <article className="role-col">
                <div
                  className="role-artifact"
                  aria-label="Simulated five founding matters capacity overview: 2 in treatment follow-up, 1 records pending, 2 demand ready for attorney review"
                >
                  <div className="role-artifact-head">
                    <span className="role-artifact-kicker">
                      Five founding matters · Simulated
                    </span>
                    <span className="role-chip role-chip-indigo">
                      Attorney review
                    </span>
                  </div>
                  <div className="role-capacity-grid">
                    <div className="role-cap-col">
                      <strong className="role-cap-count">2 matters</strong>
                      <span className="role-cap-stage">Treatment follow-up</span>
                      <span className="role-cap-owner">Catena handling</span>
                    </div>
                    <div className="role-cap-col">
                      <strong className="role-cap-count">1 matter</strong>
                      <span className="role-cap-stage">Records pending</span>
                      <span className="role-cap-owner">Catena handling</span>
                    </div>
                    <div className="role-cap-col is-ready">
                      <strong className="role-cap-count is-verified">
                        2 matters
                      </strong>
                      <span className="role-cap-stage">Demand ready</span>
                      <span className="role-cap-owner is-ready">
                        Attorney review
                      </span>
                    </div>
                  </div>
                </div>
                <h3>Managing Partners &amp; Attorneys</h3>
                <p className="role-lead">
                  Take on more cases. Absorb unexpected volume. Give your
                  existing team room to breathe.
                </p>
                <p className="role-body">
                  Choose which matters Catena carries through to an
                  attorney-ready demand package. Your paralegals stay focused on
                  clients. Your attorneys retain legal judgment. Fixed base fee
                  per matter, billed as each stage is delivered.
                </p>
                <div className="role-links">
                  <Link
                    className="role-link-primary"
                    href="/founding-firms"
                  >
                    Explore the Founding Program
                    <span className="role-link-arrow" aria-hidden="true">
                      →
                    </span>
                  </Link>
                  <Link
                    className="role-link-secondary"
                    href="/conversation?intent=five-matters"
                    onClick={() =>
                      trackSiteEvent("walkthrough_cta_clicked", {
                        cta: "role_mp_five_matters",
                      })
                    }
                  >
                    Discuss five candidate matters
                  </Link>
                </div>
              </article>

              {/* 2. Operations Managers & Paralegals */}
              <article className="role-col">
                <div
                  className="role-artifact"
                  aria-label="Simulated 13 PT ledger entries for Briarwood Physical Therapy showing 11 verified visits, 1 excluded $75 admin fee, and 1 held $220 charge on 07/19 with no signed note"
                >
                  <div className="role-artifact-head">
                    <span className="role-artifact-kicker">
                      13 PT ledger entries · Simulated
                    </span>
                    <span className="role-chip role-chip-crimson">
                      07/19 · No note · Held
                    </span>
                  </div>
                  <div
                    className="role-pt-strip"
                    role="img"
                    aria-label="13 PT ledger entries: 11 verified visits, 1 excluded $75 admin fee, and 1 held $220 charge on 07/19"
                  >
                    {MATTER_2048_PROOF.briarwoodPtStrip.map((visit) => (
                      <span
                        key={visit.id}
                        className={`role-pt-cell is-${visit.kind}`}
                        title={`${visit.date} · ${visit.amount} · ${visit.soap} (${visit.result})`}
                      >
                        {visit.kind === "gap" ? "!" : ""}
                      </span>
                    ))}
                  </div>
                  <div className="role-artifact-foot">
                    <span>11 verified · $75 admin excluded</span>
                    <strong className="role-foot-crimson">
                      07/19 {MATTER_2048_TOTALS.pending} held
                    </strong>
                  </div>
                </div>
                <h3>Operations Managers &amp; Paralegals</h3>
                <p className="role-lead">
                  The visit was billed. The treatment note is missing. Catena
                  takes it from there.
                </p>
                <p className="role-body">
                  We follow up with providers, reconcile bills against treatment
                  notes, and prepare the demand package. Your team keeps the
                  cases, the client conversations, and the case management
                  system you already use.
                </p>
                <div className="role-links">
                  <button
                    type="button"
                    className="role-link-primary role-link-btn"
                    onClick={() =>
                      openProof("gaps", "gap-bv07", "role_ops_trace_pt")
                    }
                  >
                    Trace the $220 PT charge
                    <span className="role-link-arrow" aria-hidden="true">
                      →
                    </span>
                  </button>
                  <Link
                    className="role-link-secondary"
                    href="/records-to-demand"
                    onClick={() =>
                      trackSiteEvent("brief_inspection_clicked", {
                        cta: "role_ops_brief",
                      })
                    }
                  >
                    Open the printable sample brief
                  </Link>
                </div>
              </article>

              {/* 3. Hiring a Paralegal? */}
              <article className="role-col">
                <div
                  className="role-artifact"
                  aria-label="Simulated five files in progress: 3 with Catena (#2048, #1982, #2104) and 2 needing your team (#1894 paralegal, #2012 attorney)"
                >
                  <div className="role-artifact-head">
                    <span className="role-artifact-kicker">
                      Five files in progress · Simulated
                    </span>
                    <span className="role-chip role-chip-indigo">
                      3 with Catena · 2 need your team
                    </span>
                  </div>
                  <div className="role-file-strip">
                    {HIRING_CARD_FILES.map((file) => (
                      <div
                        key={file.code}
                        className={`role-file-tile${file.tone === "coral" ? " is-firm-decision" : ""}`}
                      >
                        <span className="role-file-top">
                          <span
                            className={`role-file-dot is-${file.tone}`}
                            aria-hidden="true"
                          />
                          <strong>{file.code}</strong>
                        </span>
                        <span className="role-file-stage">{file.stage}</span>
                      </div>
                    ))}
                  </div>
                  <div className="role-artifact-foot">
                    <span>See what&apos;s pending and who acts next.</span>
                  </div>
                </div>
                <h3>Hiring a Paralegal?</h3>
                <p className="role-lead">
                  Take the time to hire the right person. We&apos;ll keep the
                  files moving.
                </p>
                <p className="role-body">
                  Catena carries five pre-lit matters while you recruit and
                  onboard. Your new hire can see what&apos;s been collected,
                  what&apos;s outstanding and what happens next on every file.
                  Fixed base fee per matter. No automatic renewal.
                </p>
                <div className="role-links">
                  <Link className="role-link-primary" href="/hiring">
                    Keep five files moving while you hire
                    <span className="role-link-arrow" aria-hidden="true">
                      →
                    </span>
                  </Link>
                  <Link className="role-link-secondary" href="/coexistence">
                    See how Catena works with your team
                  </Link>
                </div>
              </article>

              {/* 4. Legal Ops & Consultants */}
              <article className="role-col">
                <div
                  className="role-artifact"
                  aria-label="Governance and fee boundary checklist"
                >
                  <div className="role-artifact-head">
                    <span className="role-artifact-kicker">
                      Governance &amp; fee checklist
                    </span>
                    <span className="role-chip role-chip-teal">
                      Zero fee share
                    </span>
                  </div>
                  <div className="role-pill-row">
                    <span className="role-mini-pill">HIPAA BAA</span>
                    <span className="role-mini-pill">Firm-isolated data</span>
                    <span className="role-mini-pill">Fixed fee per matter</span>
                  </div>
                  <div className="role-artifact-foot">
                    <span>
                      MSA, BAA &amp; Firm Policy Card signed before File 1
                    </span>
                  </div>
                </div>
                <h3>Legal Ops &amp; Consultants</h3>
                <p className="role-lead">
                  Know exactly what you&apos;re recommending.
                </p>
                <p className="role-body">
                  See how Catena works alongside a firm&apos;s existing team and
                  systems, protects client information, and preserves attorney
                  control. Review the safeguards, pricing, and sample
                  deliverables before recommending a single matter.
                </p>
                <div className="role-links">
                  <Link className="role-link-primary" href="/security">
                    Review security and governance
                    <span className="role-link-arrow" aria-hidden="true">
                      →
                    </span>
                  </Link>
                  <Link
                    className="role-link-secondary"
                    href="/conversation?intent=security"
                    onClick={() =>
                      trackSiteEvent("walkthrough_cta_clicked", {
                        cta: "role_consult_security",
                      })
                    }
                  >
                    Request the security and BAA packet
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* BAND 4: FOUNDING OFFER (FIVE-MATTER COMMITMENT + DIRECT PRICING LINK) */}
        <section className="section-slate offer-section" id="adoption">
          <div className="container">
            <div className="offer-card">
              <div className="section-intro offer-intro">
                <h2>Start with five matters. See what your team gets back.</h2>
                <p>
                  Choose five active matters where Catena can carry the
                  recurring pre-lit work. Evaluate the quality of the completed
                  demand packages, how much time your team gets back and how
                  well Catena fits your practice.
                </p>
              </div>

              <dl className="offer-terms-grid">
                <div className="offer-term-cell">
                  <dt>5 matters</dt>
                  <dd>You choose the files</dd>
                </div>
                <div className="offer-term-cell">
                  <dt>Fixed base fee</dt>
                  <dd>Per matter</dd>
                </div>
                <div className="offer-term-cell">
                  <dt>Milestone billing</dt>
                  <dd>Pay as each stage is delivered</dd>
                </div>
                <div className="offer-term-cell">
                  <dt>No automatic renewal</dt>
                  <dd>You decide whether to continue</dd>
                </div>
              </dl>

              <p className="offer-fee-rule">
                Catena takes no share of legal fees.
              </p>

              <div className="offer-actions">
                <Link
                  className="btn-primary"
                  href="/founding-firms"
                  data-cta="offer_founding_program"
                >
                  Explore the Founding Program
                </Link>
                <div className="offer-secondary-links">
                  <Link
                    className="text-link"
                    href="/founding-firms#pricing"
                    data-cta="offer_view_pricing"
                  >
                    View pricing and terms
                  </Link>
                  <span className="hero-link-sep" aria-hidden="true">
                    ·
                  </span>
                  <Link
                    className="text-link"
                    href="/conversation?intent=five-matters"
                    data-cta="offer_five_matters"
                    onClick={() =>
                      trackSiteEvent("walkthrough_cta_clicked", {
                        cta: "offer_five_matters",
                      })
                    }
                  >
                    Discuss five candidate matters
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BAND 5: CRAWL-FRIENDLY FAQ (8/8 MATCHES JSON-LD VERBATIM) */}
        <section className="section-light faq-section" id="faq">
          <div className="container faq-layout">
            <div className="faq-intro">
              <h2>Would Catena fit the way your firm works?</h2>
              <p>
                Explore what changes, what stays with your team and how Catena
                works alongside your existing practice.
              </p>
            </div>

            <div className="faq-list">
              {HOMEPAGE_FAQS.map((item) => (
                <details key={item.question} open={item.defaultOpen}>
                  <summary>{item.question}</summary>
                  <div className="faq-answer-body">
                    <p>{item.answer}</p>
                    {item.link && (
                      <p className="faq-link-line">
                        <Link className="text-link" href={item.link.href}>
                          {item.link.label} →
                        </Link>
                      </p>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* BAND 6: FOUNDER CREDIBILITY & CLOSING INVITATION */}
        <section className="section-dark closing-section" id="founder">
          <div className="container closing-grid">
            <div className="closing-founder">
              <h2>Built like payments infrastructure.</h2>
              <p>
                Catena is led by Brian McLeod, former Director of Engineering in
                Payments at Disney Streaming with prior engineering leadership
                at Payspan healthcare payment networks. That background shapes
                how Catena runs every matter: verified evidence, dependable
                follow-through, and clear accountability at every approval
                boundary.
              </p>
            </div>

            <div className="closing-cta">
              <h2>What would still be on your team&apos;s desk?</h2>
              <p>
                In 15 minutes, walk through one simulated file with Brian
                McLeod, Catena&apos;s founder. See what you could hand off, when
                your team would step in and what five matters would cost.
              </p>
              <div className="closing-actions">
                <Link
                  className="btn-primary"
                  href="/conversation?intent=walkthrough"
                  data-cta="footer_walkthrough"
                  onClick={() =>
                    trackSiteEvent("walkthrough_cta_clicked", {
                      cta: "footer_walkthrough",
                    })
                  }
                >
                  Book a 15-minute walkthrough
                </Link>
                <span className="closing-reassurance">
                  No files or preparation needed.
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <ProofDrawer
        open={proofOpen}
        activeTab={proofTab}
        focusTargetId={proofFocusId}
        onSelectTab={(tab) => {
          setProofTab(tab);
          setProofFocusId(null);
        }}
        onClose={() => setProofOpen(false)}
      />

      <WalkthroughModal
        open={walkthroughOpen}
        onClose={() => setWalkthroughOpen(false)}
      />
    </>
  );
}
