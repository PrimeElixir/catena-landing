"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BillTrailSequence } from "@/components/BillTrailSequence";
import {
  ClientCheckinPhone,
  ClientCheckinPhoneStill,
} from "@/components/ClientCheckinPhone";
import { MorningGlance } from "@/components/MorningGlance";
import {
  ProofDrawer,
  type ProofDrawerTab,
} from "@/components/proof/ProofDrawer";
import { WalkthroughModal } from "@/components/proof/WalkthroughModal";
import { HOMEPAGE_FAQS } from "@/data/homepage";
import {
  MATTER_2048_PROOF,
  MATTER_2048_TOTALS,
} from "@/data/sample-matters";
import { trackSiteEvent } from "@/lib/posthog";

const HIRING_HANDOFF_FILES = [
  { code: "#2048", stage: "Demand ready", tone: "teal" },
  { code: "#1982", stage: "Records open", tone: "slate" },
  { code: "#2012", stage: "Bills verified", tone: "teal" },
  { code: "#1894", stage: "Records open", tone: "slate" },
  { code: "#2104", stage: "Treating", tone: "indigo" },
] as const;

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

  const openCheckinFromCompare = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const detailsEl = checkinDetailsRef.current;
    if (!detailsEl) return;
    event.preventDefault();
    const wasOpen = detailsEl.open;
    detailsEl.open = true;
    const header = document.getElementById("site-header");
    const headerHeight = header ? header.getBoundingClientRect().height : 72;
    const targetY =
      detailsEl.getBoundingClientRect().top + window.scrollY - headerHeight - 16;
    const reduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: Math.max(0, targetY),
      behavior: reduced ? "auto" : "smooth",
    });
    if (wasOpen) {
      setPhonePlayTrigger((n) => n + 1);
    }
    trackSiteEvent("client_contact_step_selected", {
      mode: "open_from_compare",
    });
  };

  return (
    <>
      <main id="main-content" tabIndex={-1}>
        {/* SCREEN 1: MONDAY AT THE FIRM (HERO + LIVING MORNING GLANCE) */}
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
              AI that works under your firm&apos;s rules, supervised by Catena
              operators, carries intake, treatment tracking, records, itemized
              bills and demand prep alongside the case system you already use.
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
                  className="text-action"
                  onClick={() => {
                    setWalkthroughOpen(true);
                    trackSiteEvent("demo_cta_clicked", {
                      cta: "hero_watch_monday",
                    });
                  }}
                >
                  Watch 3-min walkthrough
                </button>
              </div>
            </div>
            <p className="hero-reassurance">
              Your paralegals keep the client relationships. Your attorneys keep
              the judgment. No one from Catena ever calls your clients.
            </p>
          </div>

          <div className="container stage-shell">
            <MorningGlance />
          </div>

          <div className="container coexistence-band">
            <p className="coexist-statement">
              <strong>Keep your CMS and your paralegals.</strong> Before
              admission, we agree how your firm shares files, gets updates, and
              receives portable returns alongside Clio, Filevine, Litify,
              SmartAdvocate, CASEpeer, Neos, or shared folders. Direct
              connectors are scoped with founding firms before go-live.{" "}
              <Link className="text-link" href="/coexistence">
                How Catena fits your stack
              </Link>
            </p>
          </div>
        </section>

        {/* SCREEN 2: STATIC-LEGIBLE $4,200 BILL-TO-DRAFT PROOF + FULL PRE-LITIGATION SCOPE */}
        <section className="section-dark sequence-section" id="bill-to-draft">
          <div className="container">
            <div className="section-intro-dark section-intro-wide">
              <h2>One $4,200 bill, from rejected summary to cited draft.</h2>
              <p>
                Sample Matter #2048 (Simulated). Follow Alder Creek Orthopedics
                through three states, or click any panel to inspect the source.
              </p>
            </div>

            <BillTrailSequence onOpenProof={openProof} />

            <div className="slice-intro">
              <h3>Where this sits across the full pre-litigation scope</h3>
              <p>
                Founding firms start with five matters in Records-to-Demand and
                can include Case Assessment upstream. Every stage runs on AI
                under your firm&apos;s rules, supervised by Catena operators.{" "}
                <Link className="text-link-light" href="/founding-firms">
                  View founding program scope
                </Link>
              </p>
            </div>

            <div
              className="scope-groups"
              aria-label="Full Catena pre-litigation operating scope"
            >
              <div className="scope-group-catena">
                <div className="scope-group-label">Catena carries</div>
                <ol className="scope-group-stages scope-group-stages-4">
                  <li className="scope-stage-item">
                    <h4>Case Assessment</h4>
                    <p>
                      Crash reports, coverage checks, draft limitation dates,
                      and intake readiness.
                    </p>
                  </li>
                  <li className="scope-stage-item">
                    <h4>Claim Opening &amp; Treatment Continuity</h4>
                    <p>
                      LORs, claim-opening packets, zero-PHI check-ins, gap
                      alerts, and firm call briefs.
                    </p>
                  </li>
                  <li className="scope-stage-item">
                    <h4>Records &amp; Itemized-Bill Audit</h4>
                    <p>
                      Provider follow-ups, bare-summary rejection, and
                      CMS-1500/UB-04 clinical audits.
                    </p>
                  </li>
                  <li className="scope-stage-item">
                    <h4>Attorney-Ready Demand</h4>
                    <p>
                      Page-cited chronology, verified specials, numbered
                      exhibits, and firm-format draft or packet.
                    </p>
                  </li>
                </ol>
              </div>

              <div className="scope-group-firm">
                <div className="scope-group-label scope-group-label-firm">
                  Your firm exclusively
                </div>
                <ol className="scope-group-stages" start={5}>
                  <li className="scope-stage-item">
                    <h4>Valuation, Liens &amp; Settlement</h4>
                    <p>
                      Client calls, legal advice, demand figure, negotiation,
                      lien resolution, and sign-off.
                    </p>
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
                  Catena carries pre-lit work from treatment follow-up through
                  an attorney-ready demand package at a fixed fee per matter,
                  billed as each stage is delivered. Your firm keeps every
                  client relationship and approves every draft.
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

              <article className="role-col">
                <div
                  className="role-artifact"
                  aria-label="Simulated 13-visit Briarwood PT ledger showing 11 verified visits, 1 excluded $75 admin fee, and 1 held $220 visit on 07/19 with no signed note"
                >
                  <div className="role-artifact-head">
                    <span className="role-artifact-kicker">
                      13-visit PT ledger · Simulated
                    </span>
                    <span className="role-chip role-chip-crimson">
                      07/19 · No note · Held
                    </span>
                  </div>
                  <div className="role-pt-strip" role="img" aria-label="11 verified visits, 1 excluded $75 admin fee, and 1 held $220 visit on 07/19">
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

              <article className="role-col">
                <div className="role-artifact" aria-label="Governance and fee boundary checklist">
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
                    <span>MSA, BAA &amp; Firm Policy Card signed before File 1</span>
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

              <article className="role-col">
                <div
                  className="role-artifact"
                  aria-label="Simulated five active matters at different lifecycle stages ready for handoff to a new paralegal"
                >
                  <div className="role-artifact-head">
                    <span className="role-artifact-kicker">
                      5 matters · Simulated
                    </span>
                    <span className="role-chip role-chip-teal">
                      Ready for handoff
                    </span>
                  </div>
                  <div className="role-file-strip">
                    {HIRING_HANDOFF_FILES.map((file) => (
                      <div key={file.code} className="role-file-tile">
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
                    <span>
                      Each file includes documented progress, outstanding items,
                      and next steps
                    </span>
                  </div>
                </div>
                <h3>Hiring a Paralegal?</h3>
                <p className="role-lead">
                  Take the time to hire the right person. We&apos;ll keep the
                  files moving.
                </p>
                <p className="role-body">
                  Catena carries five pre-lit matters while you recruit and
                  onboard. Your new hire starts with current records, reconciled
                  bills, and a clear view of what&apos;s outstanding. Fixed fee
                  per matter. No ongoing commitment.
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
            </div>
          </div>
        </section>

        {/* BAND 4: CONCISE CONTRAST & ADOPTION WITH SINGLE PRICING ANCHOR */}
        <section className="section-slate contrast-section" id="adoption">
          <div className="container">
            <div className="section-intro">
              <h2>
                Neither another tool to prompt nor outside staff on your phones.
              </h2>
              <p>
                Catena runs between drafting tools your paralegals still have to
                feed and outsourced staff on your client phone lines.
              </p>
            </div>

            <div className="compare-layout">
              <div className="compare-grid">
                <div className="compare-col">
                  <h3>Drafting tools</h3>
                  <p>
                    Still leave paralegals chasing providers through incomplete
                    folders and feeding files manually.
                  </p>
                </div>
                <div className="compare-col">
                  <h3>Outsourced staffing</h3>
                  <p>Put third-party workers on your client phone lines.</p>
                </div>
                <div className="compare-col compare-col-catena">
                  <h3>Catena</h3>
                  <p>
                    AI under your firm&apos;s rules, supervised by Catena
                    operators, across intake, treatment tracking, retrieval,
                    bill reconciliation, and demand prep alongside your existing
                    tools, with zero outside client callers and full firm
                    control.
                  </p>
                </div>
              </div>

              <div className="compare-phone-wrap">
                <ClientCheckinPhoneStill />
                <a
                  className="text-link"
                  href="#client-checkin-detail"
                  onClick={openCheckinFromCompare}
                >
                  See the four-step check-in
                </a>
              </div>
            </div>

            <div className="adoption-band">
              <div className="adoption-head">
                <h2>A case manager leaves. The operating record does not.</h2>
                <Link className="text-link" href="/founding-firms">
                  Review founding terms &amp; pricing
                </Link>
              </div>
              <p className="pricing-anchor">
                <strong>
                  Five founding matters · fixed per-matter terms · billed
                  30/30/40 at fixed delivery milestones · no automatic renewal ·
                  provider copy fees pass through at cost.
                </strong>{" "}
                Catena is selecting founding firms and agrees a start window in
                writing before requesting live files.
              </p>

              <div className="adoption-steps">
                <div className="adoption-step">
                  <h3>Start with five matters</h3>
                  <p>
                    Begin with five active, backlogged, or turnover-impacted
                    files to inspect audited specials, Morning Glance decisions,
                    and page-cited drafts in your own workflow.
                  </p>
                </div>
                <div className="adoption-step">
                  <h3>30-day stall rule</h3>
                  <p>
                    Route any file crossing 30 days without record progress or
                    carrying heavy provider follow-up so aged queues keep
                    moving.
                  </p>
                </div>
                <div className="adoption-step">
                  <h3>Standing pre-lit caseload</h3>
                  <p>
                    Carry an active book with clear firm boundaries and portable
                    records returned in your folder structure even when staffing
                    changes.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BAND 5: CRAWL-FRIENDLY FAQ (PRE-REVENUE SAFE & MATCHES JSON-LD 7/7 VERBATIM) */}
        <section className="section-light faq-section" id="faq">
          <div className="container faq-layout">
            <div className="faq-intro">
              <h2>Questions to ask before you send a file.</h2>
              <p>
                Read only what you want to verify. Every operational boundary,
                coexistence rule, and pre-work gate is written in plain
                language.
              </p>
            </div>

            <div className="faq-list">
              {HOMEPAGE_FAQS.map((item) => (
                <details key={item.question} open={item.defaultOpen}>
                  <summary>{item.question}</summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* BAND 6: FOUNDER CREDIBILITY & CLOSING BAND */}
        <section className="section-dark closing-section" id="founder">
          <div className="container closing-grid">
            <div className="closing-founder">
              <h2>Built like payments infrastructure.</h2>
              <p>
                Catena is led by Brian McLeod, former Director of Engineering in
                Payments at Disney Streaming with prior engineering leadership
                at Payspan healthcare payment networks. The system treats every
                medical page, billing code, and approval boundary like an
                auditable financial ledger.
              </p>
            </div>

            <div className="closing-cta">
              <h2>
                See a simulated Morning Glance and sample demand in 15 minutes.
              </h2>
              <p>
                Inspect the operating flow, itemized audit trail, and complete
                draft demand package directly with no slide deck required.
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
                <button
                  type="button"
                  className="text-link-light"
                  onClick={() => {
                    setWalkthroughOpen(true);
                    trackSiteEvent("demo_cta_clicked", {
                      cta: "footer_watch_monday",
                    });
                  }}
                >
                  Watch 3-min walkthrough: Ninety seconds on Monday
                </button>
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
