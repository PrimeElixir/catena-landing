"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BillTrailSequence } from "@/components/BillTrailSequence";
import { ClientCheckinPhone } from "@/components/ClientCheckinPhone";
import { FilmPreviewSection } from "@/components/FilmPreviewSection";
import { LifecycleScopeExplorer } from "@/components/LifecycleScopeExplorer";
import {
  MorningGlance,
  type MorningGlanceHandle,
} from "@/components/MorningGlance";
import { FilmModal } from "@/components/proof/FilmModal";
import {
  ProofDrawer,
  type ProofDrawerTab,
} from "@/components/proof/ProofDrawer";
import { HOMEPAGE_FAQS } from "@/data/homepage";
import {
  HIRING_CARD_FILES,
  MATTER_2048_PROOF,
  MATTER_2048_TOTALS,
} from "@/data/sample-matters";
import {
  SHELL_MAKE_TIME_FILM,
  getFilmEngagementContext,
  recordFilmSessionUpdate,
  type FilmLaunchSource,
} from "@/lib/film";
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

function ScopeScalesIcon() {
  return (
    <svg
      className="scope-stage-svg"
      width="18"
      height="18"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14 5.5V22.5M9.5 22.5H18.5M6.5 9H21.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M7.5 9L4.8 15.5H10.2L7.5 9ZM20.5 9L17.8 15.5H23.2L20.5 9Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M4.8 15.5C5.2 17.2 6.3 18 7.5 18C8.7 18 9.8 17.2 10.2 15.5M17.8 15.5C18.2 17.2 19.3 18 20.5 18C21.7 18 22.8 17.2 23.2 15.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HomeExperience() {
  const [proofOpen, setProofOpen] = useState(false);
  const [proofTab, setProofTab] = useState<ProofDrawerTab>("demand");
  const [proofFocusId, setProofFocusId] = useState<string | null>(null);
  const [filmOpen, setFilmOpen] = useState(false);
  const [filmSource, setFilmSource] = useState<FilmLaunchSource>("hero");
  const [phonePlayTrigger, setPhonePlayTrigger] = useState(0);
  const [rolesRevealState, setRolesRevealState] = useState<
    "idle" | "ready" | "revealed"
  >("idle");
  const checkinDetailsRef = useRef<HTMLDetailsElement | null>(null);
  const rolesGridRef = useRef<HTMLDivElement | null>(null);
  const heroSampleDecisionRef = useRef<HTMLButtonElement | null>(null);
  const heroFilmLinkRef = useRef<HTMLButtonElement | null>(null);
  const filmTriggerRef = useRef<HTMLElement | null>(null);
  const morningGlanceRef = useRef<MorningGlanceHandle | null>(null);

  const openFilm = (
    source: FilmLaunchSource,
    trigger: HTMLElement | null = null,
  ) => {
    filmTriggerRef.current = trigger;
    setFilmSource(source);
    setFilmOpen(true);
    recordFilmSessionUpdate({ source });
    trackSiteEvent("film_opened", {
      film_id: SHELL_MAKE_TIME_FILM.id,
      source,
    });
  };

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
        <section className="home-hero" id="top" data-site-section="home-hero">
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
              We run Catena OS for you. We track treatment, chase records and
              itemized bills, and draft a demand with page citations. When we
              need your authority, we send the evidence and a question. You
              decide, and we follow through. Keep your case system. No new
              dashboard to monitor. Your firm handles every client call and
              legal decision.
            </p>
            <div className="hero-cta-stack">
              <div className="hero-cta-row">
                <Link
                  className="btn-primary"
                  href="/conversation?intent=walkthrough"
                  data-cta="hero_walkthrough"
                  onClick={() =>
                    trackSiteEvent("walkthrough_cta_clicked", {
                      cta: "hero_walkthrough",
                      ...getFilmEngagementContext(),
                    })
                  }
                >
                  Book a 15-minute walkthrough
                </Link>
                <button
                  ref={heroSampleDecisionRef}
                  type="button"
                  className="btn-hero-secondary"
                  data-cta="hero_try_sample_decision"
                  onClick={() =>
                    morningGlanceRef.current?.openDecision(
                      "elena",
                      heroSampleDecisionRef.current,
                    )
                  }
                >
                  Try a sample decision
                </button>
              </div>
              <div className="hero-overview-row">
                <button
                  ref={heroFilmLinkRef}
                  type="button"
                  className="text-action hero-video-link"
                  data-cta="hero_watch_film"
                  aria-haspopup="dialog"
                  onClick={() => openFilm("hero", heroFilmLinkRef.current)}
                >
                  <PlayTriangleIcon />
                  <span>Watch the 90-second film</span>
                </button>
              </div>
            </div>
          </div>

          <div className="container stage-shell">
            <MorningGlance ref={morningGlanceRef} />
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

        {/* FILM PREVIEW: SHE'LL MAKE TIME (10s SILENT LOOP -> 1:30 FULL FILM MODAL) */}
        <FilmPreviewSection
          filmModalOpen={filmOpen}
          onOpenFilm={(trigger) => openFilm("preview", trigger)}
        />

        {/* SCREEN 2: $4,200 BILL-TO-DRAFT PROOF + COMBINED SCOPE & OWNERSHIP + #2048 ACCORDIONS */}
        <section
          className="section-dark sequence-section"
          id="bill-to-draft"
          data-site-section="home-bill-to-draft"
        >
          <div className="container">
            <div className="section-intro-dark section-intro-wide">
              <h2>
                <span className="h2-line">The provider sent a balance.</span>{" "}
                <span className="h2-line">
                  Your attorney receives a cited draft demand.
                </span>
              </h2>
              <p>
                Catena obtains the itemized bill, reconciles every charge
                against the treatment records and prepares the draft for your
                attorney&apos;s review.
              </p>
            </div>

            <BillTrailSequence onOpenProof={openProof} />

            <div className="operational-walkthrough-row">
              <Link
                className="operational-walkthrough-link"
                href="/demo/catenamonday"
                data-cta="how_it_works_operational_walkthrough"
                onClick={() =>
                  trackSiteEvent("demo_cta_clicked", {
                    cta: "how_it_works_operational_walkthrough",
                    ...getFilmEngagementContext(),
                  })
                }
              >
                <span className="operational-play-badge" aria-hidden="true">
                  <PlayTriangleIcon />
                </span>
                <span className="operational-walkthrough-text">
                  Watch the 3-minute operational walkthrough
                </span>
              </Link>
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

        {/* BAND 2B: PRE-LITIGATION LIFECYCLE & SCOPE (WHITE SURFACE + DARK NAVY PANEL) */}
        <section
          className="section-light lifecycle-scope-section"
          id="lifecycle-scope"
          data-site-section="home-lifecycle-scope"
        >
          <div className="container">
            <div className="lifecycle-scope-header">
              <h2>
                Your paralegals keep the case.{" "}
                <span className="lifecycle-scope-accent">
                  Catena owns the follow-through.
                </span>
              </h2>
              <p className="lifecycle-scope-subhead">
                From crash report to closing statement. Select any stage to see
                the follow-through.
              </p>
            </div>

            <LifecycleScopeExplorer />

            <div className="lifecycle-scope-footer">
              <div className="lifecycle-firm-boundary">
                <span className="lifecycle-firm-icon" aria-hidden="true">
                  <ScopeScalesIcon />
                </span>
                <span>
                  <strong>Your firm exclusively:</strong> Client calls, legal
                  judgment, valuation, sending the demand, negotiation,
                  releases, lien resolution and funds. The client decides
                  whether to settle.
                </span>
              </div>
              <Link
                className="lifecycle-pricing-link"
                href="/founding-firms#pricing"
                data-cta="scope_view_pricing"
              >
                See five-matter pricing and terms →
              </Link>
            </div>
          </div>
        </section>

        {/* BAND 3: MULTI-ROLE VALUE GRID (ALL 4 BUYER PERSONAS) */}
        <section
          className="section-light roles-section"
          id="roles"
          data-site-section="home-roles"
        >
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
                        ...getFilmEngagementContext(),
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
                        ...getFilmEngagementContext(),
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
        <section
          className="section-slate offer-section"
          id="adoption"
          data-site-section="home-founding-offer"
        >
          <div className="container">
            <div className="offer-card">
              <div className="section-intro offer-intro">
                <h2>Start with five matters. See what your team gets back.</h2>
                <p>
                  Start with five matters for a fixed fee per matter, published
                  in full. The final milestone is earned only when you accept
                  the handover. Our errors are corrected at no charge. No
                  automatic renewal.
                </p>
              </div>

              <dl className="offer-terms-grid">
                <div className="offer-term-cell">
                  <dt>5 matters</dt>
                  <dd>You choose the files</dd>
                </div>
                <div className="offer-term-cell">
                  <dt>Fixed fee</dt>
                  <dd>Per matter, published in full</dd>
                </div>
                <div className="offer-term-cell">
                  <dt>Accepted handover</dt>
                  <dd>Final milestone earned on acceptance</dd>
                </div>
                <div className="offer-term-cell">
                  <dt>No automatic renewal</dt>
                  <dd>Our errors corrected at no charge</dd>
                </div>
              </dl>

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
                    See five-matter pricing and terms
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
                        ...getFilmEngagementContext(),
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
        <section
          className="section-light faq-section"
          id="faq"
          data-site-section="home-faq"
        >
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
        <section
          className="section-dark closing-section"
          id="founder"
          data-site-section="home-closing"
        >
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
                      ...getFilmEngagementContext(),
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

      <FilmModal
        open={filmOpen}
        source={filmSource}
        triggerRef={filmTriggerRef}
        onClose={() => setFilmOpen(false)}
        onTrySampleDecision={() => {
          setFilmOpen(false);
          morningGlanceRef.current?.openDecision(
            "elena",
            heroSampleDecisionRef.current,
          );
        }}
      />
    </>
  );
}
