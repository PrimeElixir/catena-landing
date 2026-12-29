import type { Metadata } from "next";
import Link from "next/link";
import { GapInventory } from "@/components/GapInventory";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";
import { COMMERCIAL } from "@/data/commercial";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/founding-firms",
  title: "Founding Program | Start With Five Matters",
  description:
    `Start with five tort-state pre-suit matters at a fixed base fee of ${COMMERCIAL.fixedBaseFeeFormatted} each, from claim opening through attorney-ready demand preparation, on 30/30/40 delivery milestones with no automatic renewal.`,
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: "/" },
  { name: "Founding Program", path: "/founding-firms" },
]);

const FOUNDING_CATENA_RESPONSIBILITIES = [
  {
    title: "Claim opening and treatment follow-up",
    detail:
      "Letters of representation, check-ins and gap tracking under your firm's rules.",
  },
  {
    title: "Records and bills",
    detail:
      "We follow up with providers, obtain itemized bills and check charges against clinical notes.",
  },
  {
    title: "Demand preparation",
    detail:
      "A cited draft in your format or a reconciled packet for your drafting tool.",
  },
] as const;

export default function FoundingFirmsPage() {
  const b = COMMERCIAL.scopeBounds;
  const d = COMMERCIAL.demandPackageDeliverable;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <RouteTelemetry route="founding-cohort" />
      <main id="main-content" tabIndex={-1}>
        <section
          className="hero-section subpage-hero"
          data-site-section="founding-hero-terms"
        >
          <div className="container">
            <div className="subpage-hero-grid">
              <div className="hero-left">
                <p className="hero-category">
                  Cohort 1 · Founding five-matter engagement
                </p>
                <h1>
                  Start with five matters at a fixed base fee of{" "}
                  {COMMERCIAL.fixedBaseFeeFormatted} each.
                </h1>
                <p className="hero-subcopy">
                  Catena opens the claim, follows up on treatment, retrieves
                  records and reconciles itemized bills. We prepare a draft
                  demand in your firm&apos;s format or a reconciled packet for
                  your drafting tool.
                </p>
                <div className="hero-cta-group">
                  <TrackedLink
                    href="/conversation?intent=five-matters"
                    className="btn-primary"
                    ctaName="founding_discuss"
                    eventName="walkthrough_cta_clicked"
                  >
                    Discuss five matters
                  </TrackedLink>
                  <div className="subpage-inline-links">
                    <TrackedLink
                      href="/records-to-demand"
                      className="text-link"
                      ctaName="founding_inspect_brief"
                      eventName="brief_inspection_clicked"
                    >
                      Inspect a simulated demand package
                    </TrackedLink>
                    <span className="link-dot" aria-hidden="true">
                      ·
                    </span>
                    <TrackedLink
                      href="/conversation?intent=loi"
                      className="text-link"
                      ctaName="founding_loi"
                      eventName="loi_cta_clicked"
                    >
                      Request 1-Page Founding LOI
                    </TrackedLink>
                  </div>
                </div>
              </div>

              <div className="subpage-terms-card">
                <div className="subpage-terms-head" id="pricing">
                  <h2>Cohort 1 pricing &amp; engagement terms</h2>
                  <span>Paid founding batch · {b.renewalPolicy}</span>
                </div>
                <dl className="subpage-terms-list">
                  <div className="subpage-term-row">
                    <dt>Batch size &amp; scope</dt>
                    <dd>
                      <strong>
                        {COMMERCIAL.foundingBatchCount} matters (
                        {COMMERCIAL.foundingBatchTotalFormatted} base)
                      </strong>
                      <span>
                        Tort-state pre-suit bodily injury · One claimant and one
                        incident per matter
                      </span>
                    </dd>
                  </div>
                  <div className="subpage-term-row">
                    <dt>Base fee</dt>
                    <dd>
                      <strong className="founding-fee-primary">
                        {COMMERCIAL.fixedBaseFeeFormatted} per matter{" "}
                        <span className="founding-fee-post">
                          ({COMMERCIAL.postCohort1FeeFormatted} per matter after
                          Cohort{"\u00A0"}1)
                        </span>
                      </strong>
                      <span>
                        Claim opening through attorney-ready demand preparation
                      </span>
                    </dd>
                  </div>
                  <div className="subpage-term-row">
                    <dt>Reorder protection</dt>
                    <dd>
                      <strong>
                        {COMMERCIAL.reorderLockMonths}-month{" "}
                        {COMMERCIAL.fixedBaseFeeFormatted} rate lock
                      </strong>
                      <span>Begins at first live matter admission</span>
                    </dd>
                  </div>
                  <div className="subpage-term-row">
                    <dt>Billing</dt>
                    <dd>
                      <strong>30 / 30 / 40 delivery milestones</strong>
                      <span>
                        Pay as each milestone is earned · No share of legal fees
                      </span>
                    </dd>
                  </div>
                  <div className="subpage-term-row">
                    <dt>Rework &amp; cancellation</dt>
                    <dd>
                      <strong>{b.reworkCost}</strong>
                      <span>{COMMERCIAL.cancellationRule}</span>
                    </dd>
                  </div>
                </dl>
                <div
                  className="founding-optional-block"
                  aria-label="Add-on services"
                >
                  <div className="founding-optional-head">
                    Add-on services
                  </div>
                  <dl className="founding-optional-list">
                    {COMMERCIAL.optionalGroups.map((group) => (
                      <div
                        key={group.name}
                        className={`founding-optional-row ${
                          group.arrangedSeparately ? "is-separate" : ""
                        }`}
                      >
                        <dt>
                          <span>{group.name}</span>
                          <span className="founding-opt-pill">
                            {group.status}
                          </span>
                        </dt>
                        <dd>{group.wording}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="founding-optional-boundary">
                    {COMMERCIAL.separateServicesBoundary}
                  </p>
                </div>
                <p className="subpage-terms-footnote">
                  {COMMERCIAL.selectionTimingNote}
                </p>
              </div>
            </div>

            <div
              className="hiring-terms-panel founding-scope-strip"
              aria-label="Per-matter scope limits and additional charges"
            >
              <dl className="hiring-terms-grid founding-scope-grid">
                {COMMERCIAL.scopeHighlights.map((item) => (
                  <div key={item.label} className="hiring-term-item">
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="hiring-terms-foot">
                <a href="#commercial-terms" className="text-link">
                  View full commercial terms ↓
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Visual 30/30/40 Milestones Strip (Founding-only) + Drafting Offset + Disclosures */}
        <section className="band-paper-alt">
          <div className="container">
            <div
              className="founding-milestone-panel"
              data-site-section="founding-milestones"
              aria-label="30 / 30 / 40 per-matter milestone billing"
            >
              <p className="founding-milestone-kicker">
                Milestone billing · 30 / 30 / 40 per matter
              </p>
              <h2>What earns each payment?</h2>

              <ol className="founding-milestone-strip">
                {COMMERCIAL.milestones.map((m, idx) => (
                  <li
                    key={m.index}
                    className={`founding-milestone-stage ${idx === 2 ? "is-final" : ""}`}
                  >
                    <div className="founding-stage-value">
                      <strong>{m.amount}</strong>
                      <span>{m.share}</span>
                    </div>
                    <h3>{m.title}</h3>
                    {idx === 0 && (
                      <p className="founding-stage-timing">{m.timing}</p>
                    )}
                  </li>
                ))}
              </ol>

              <div className="founding-milestone-foot">
                <p className="founding-milestone-rule">
                  <strong>{COMMERCIAL.milestoneTwoRule}</strong>{" "}
                  <span>
                    Segment widths represent per-matter fee share, not elapsed
                    time.
                  </span>
                </p>

                <details className="founding-milestone-details">
                  <summary>
                    <span>See full milestone deliverables and conditions</span>
                    <span className="topic-chevron" aria-hidden="true" />
                  </summary>
                  <div className="founding-milestone-details-body">
                    <dl className="founding-milestone-cond-list">
                      {COMMERCIAL.milestones.map((m) => (
                        <div key={m.index} className="founding-milestone-cond">
                          <dt>
                            {m.amount} ({m.share}) · {m.title}
                            {m.index === 1 ? ` · ${m.timing}` : ""}
                          </dt>
                          <dd>
                            <p>{m.deliverable}</p>
                            <p className="founding-cond-note">{m.rule}</p>
                          </dd>
                        </div>
                      ))}
                    </dl>
                    <p className="founding-cond-invoicing">
                      {b.reworkCost} Line-item invoicing aligns with ABA Formal
                      Op. 512 and Texas Op. 706 with no share of legal fees.
                    </p>
                  </div>
                </details>
              </div>
            </div>

            <div
              className="subpage-split-offset"
              data-site-section="founding-comparison-terms"
            >
              <div className="offset-card">
                <h3>Why drafting buyers inspect the actual letter</h3>
                <p>{COMMERCIAL.buyerOffset.summary}</p>
                <p className="offset-sub">
                  Read the August 10 outward draft beside its verified specials
                  ledger before committing a batch so counsel can judge prose
                  quality, page citations, and audit separation.{" "}
                  <TrackedLink
                    href="/records-to-demand"
                    className="text-link"
                    ctaName="founding_offset_inspect"
                    eventName="brief_inspection_clicked"
                  >
                    Inspect a simulated demand package
                  </TrackedLink>
                </p>

                <table className="subpage-compare-table">
                  <thead>
                    <tr>
                      <th>Comparison term</th>
                      <th>Standalone demand tool</th>
                      <th>Catena Cohort 1</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td data-label="Term">Base fee per matter</td>
                      <td data-label="Standalone tool" className="is-num">
                        $500 to $800
                      </td>
                      <td data-label="Catena Cohort 1" className="is-num is-accent">
                        {COMMERCIAL.fixedBaseFeeFormatted} fixed
                      </td>
                    </tr>
                    <tr>
                      <td data-label="Term">Records &amp; itemized bill chasing</td>
                      <td data-label="Standalone tool">
                        Left to firm paralegals
                      </td>
                      <td data-label="Catena Cohort 1" className="is-accent">
                        Included end{"\u2011"}to{"\u2011"}end
                      </td>
                    </tr>
                    <tr>
                      <td data-label="Term">Bare balance summaries</td>
                      <td data-label="Standalone tool">
                        Drafts on uploaded folder
                      </td>
                      <td data-label="Catena Cohort 1" className="is-accent">
                        Rejected before counting
                      </td>
                    </tr>
                    <tr>
                      <td data-label="Term">Client treatment check{"\u2011"}ins</td>
                      <td data-label="Standalone tool">None</td>
                      <td data-label="Catena Cohort 1" className="is-accent">
                        Zero{"\u2011"}PHI secure capture
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="subpage-disclosures" id="commercial-terms">
                <h3>Commercial &amp; onboarding details</h3>
                <p className="subpage-disclosures-lead">
                  Open any clause below for exact scope bounds, Month 6 rules,
                  and non-binding LOI terms.
                </p>

                <details className="subpage-disclosure">
                  <summary>
                    <span>How file one moves &amp; CMS coexistence</span>
                    <span className="topic-chevron" aria-hidden="true" />
                  </summary>
                  <div className="subpage-disclosure-body">
                    <p>{COMMERCIAL.fileOneHandoffNote}</p>
                    <p>
                      Works alongside Clio, Filevine, Litify, SmartAdvocate,
                      CASEpeer, Neos, or shared folders through agreed intake
                      handoffs, status updates, and portable folder returns.
                      Direct connectors are scoped with founding firms before
                      go-live.
                    </p>
                  </div>
                </details>

                <details className="subpage-disclosure">
                  <summary>
                    <span>
                      Scope bounds, additional providers, copy fees &amp; add-on
                      services
                    </span>
                    <span className="topic-chevron" aria-hidden="true" />
                  </summary>
                  <div className="subpage-disclosure-body">
                    <p>
                      <strong>Standard engagement.</strong> The{" "}
                      {COMMERCIAL.fixedBaseFeeFormatted} base fee includes claim
                      opening, letters of representation, treatment follow-up,
                      records and itemized-bill retrieval, reconciliation and
                      attorney-ready demand preparation. Each matter covers one
                      claimant and one incident, up to five providers, 1,500
                      relevant pages and six months. Catena stops at accepted
                      handover under the five-matter engagement.
                    </p>
                    <p>
                      <strong>Case Assessment add-on.</strong>{" "}
                      {COMMERCIAL.optionalUpstreamIntake.note}
                    </p>
                    <p>
                      <strong>
                        Demand Follow-Up &amp; Offers and Liens &amp; Closing
                        add-ons.
                      </strong>{" "}
                      Arranged separately. You decide which matters each service
                      covers, and we agree a start date. Ask us about timing.{" "}
                      {COMMERCIAL.separateServicesBoundary}
                    </p>
                    <p>
                      <strong>Additional provider &amp; continuation:</strong>{" "}
                      Additional provider: {b.extraProviderFee}. Optional
                      continuation after month six: {b.continuationFee}.
                    </p>
                    <p>
                      <strong>Copy fees and rework:</strong>{" "}
                      {b.passThroughFees} {b.reworkCost} {b.renewalPolicy}
                    </p>
                  </div>
                </details>

                <details className="subpage-disclosure">
                  <summary>
                    <span>{COMMERCIAL.endingAndMonth6Rule.headline}</span>
                    <span className="topic-chevron" aria-hidden="true" />
                  </summary>
                  <div className="subpage-disclosure-body">
                    <p>{COMMERCIAL.endingAndMonth6Rule.body}</p>
                  </div>
                </details>

                <details className="subpage-disclosure">
                  <summary>
                    <span>Founder-led Cohort 1 &amp; non-binding LOI notice</span>
                    <span className="topic-chevron" aria-hidden="true" />
                  </summary>
                  <div className="subpage-disclosure-body">
                    <p>
                      Every Cohort 1 engagement is led directly by Brian McLeod
                      ({COMMERCIAL.contractingParty}), former Director of
                      Engineering in Payments at Disney Streaming with prior
                      engineering leadership at Payspan healthcare payment
                      networks, bringing payment-grade auditability to
                      pre-litigation case readiness.
                    </p>
                    <p>
                      {COMMERCIAL.loiDisclosure} {COMMERCIAL.loiReadinessNote}
                    </p>
                  </div>
                </details>
              </div>
            </div>
          </div>
        </section>

        {/* 7-10 Day Baseline Inventory */}
        <section
          className="band-paper"
          data-site-section="founding-baseline-inventory"
        >
          <div className="container">
            <div className="subpage-band-head">
              <h2>What arrives 7–10 days after we admit each matter</h2>
              <p>{COMMERCIAL.inventoryCommitment.primary}</p>
              <p className="founding-inventory-boundary">
                {COMMERCIAL.inventoryCommitment.boundary}
              </p>
            </div>
            <div className="subpage-well">
              <GapInventory />
            </div>
          </div>
        </section>

        {/* Responsibilities: 3x3 Split (Catena handles vs. Your firm exclusively) */}
        <section
          className="band-paper-alt founding-responsibilities-band"
          data-site-section="founding-responsibilities"
        >
          <div className="container">
            <div className="subpage-band-head">
              <p className="hero-category">Responsibilities</p>
              <h2>Who handles what?</h2>
            </div>

            <div className="founding-resp-split">
              <article className="founding-resp-col is-catena">
                <h3>Catena handles</h3>
                <dl className="founding-resp-list">
                  {FOUNDING_CATENA_RESPONSIBILITIES.map((item) => (
                    <div key={item.title} className="founding-resp-item">
                      <dt>{item.title}</dt>
                      <dd>{item.detail}</dd>
                    </div>
                  ))}
                </dl>

                <details className="founding-draft-details">
                  <summary>
                    <span>See what comes with the draft</span>
                    <span className="topic-chevron" aria-hidden="true" />
                  </summary>
                  <div className="founding-draft-details-body">
                    <ol className="founding-deliverables-list">
                      {d.components.map((c) => (
                        <li key={c.title}>
                          <strong>{c.title}:</strong> {c.detail}
                        </li>
                      ))}
                    </ol>
                    <p className="founding-draft-alt">
                      {d.draftingToolAlternative}
                    </p>
                    <p className="founding-draft-link-row">
                      <TrackedLink
                        href="/records-to-demand"
                        className="text-link"
                        ctaName="founding_draft_details_inspect"
                        eventName="brief_inspection_clicked"
                      >
                        Inspect simulated Matter #2048 deliverables &rarr;
                      </TrackedLink>
                    </p>
                  </div>
                </details>
              </article>

              <article className="founding-resp-col is-firm">
                <h3>Your firm exclusively</h3>
                <dl className="founding-resp-list">
                  {d.attorneyStoppingPoints.map((p) => (
                    <div key={p.title} className="founding-resp-item">
                      <dt>{p.title}</dt>
                      <dd>{p.detail}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            </div>

            <div className="subpage-light-cta-row">
              <TrackedLink
                href="/conversation?intent=loi"
                className="btn-primary"
                ctaName="founding_bottom_loi"
                eventName="loi_cta_clicked"
              >
                Request 1-Page Founding LOI
              </TrackedLink>
              <TrackedLink
                href="/records-to-demand"
                className="text-link"
                ctaName="founding_bottom_inspect"
                eventName="brief_inspection_clicked"
              >
                Inspect a simulated demand package
              </TrackedLink>
              <Link href="/demo/catenamonday" className="text-link">
                Watch 3-min walkthrough: Ninety seconds on Monday
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
