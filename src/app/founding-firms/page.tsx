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
    "Start with five tort-state pre-suit matters at a fixed base fee of $1,000 each, from claim opening through attorney-ready demand preparation, on 30/30/40 delivery milestones with no automatic renewal.",
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: "/" },
  { name: "Founding Program", path: "/founding-firms" },
]);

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
        <section className="hero-section subpage-hero">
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
                          ({COMMERCIAL.postCohort1FeeFormatted} after Cohort
                          {"\u00A0"}1)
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
                    <dt>{COMMERCIAL.optionalUpstreamIntake.name}</dt>
                    <dd>
                      <strong>
                        {
                          COMMERCIAL.optionalUpstreamIntake
                            .perAssessedMatterFormatted
                        }
                      </strong>
                      <span>{COMMERCIAL.optionalUpstreamIntake.summary}</span>
                    </dd>
                  </div>
                </dl>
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

        {/* Visual 30/30/40 Milestones + Drafting Offset + Disclosures */}
        <section className="band-paper-alt">
          <div className="container">
            <div className="subpage-band-head">
              <h2>Earned across 30 / 30 / 40 verified milestones</h2>
              <p>
                Calendar time alone earns nothing. Milestones clear only when
                verified deliverables arrive, with any Catena-caused rework at
                $0 and ABA Formal Op. 512 / Texas Op. 706 line-item invoicing.
              </p>
            </div>

            <div className="milestone-grid-3">
              {COMMERCIAL.milestones.map((m, idx) => (
                <article
                  key={m.index}
                  className={`milestone-card ${idx === 2 ? "is-final" : ""}`}
                >
                  <div className="milestone-top">
                    <span className="milestone-share">{m.share}</span>
                    <span className="milestone-amount">{m.amount}</span>
                  </div>
                  <h3>{m.title}</h3>
                  <p className="milestone-timing">{m.timing}</p>
                  <p className="milestone-body">{m.deliverable}</p>
                  <p className="milestone-rule">{m.rule}</p>
                </article>
              ))}
            </div>

            <div className="subpage-split-offset">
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
                        $1,000 fixed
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
                      Scope bounds, extended providers, copy fees &amp; Case
                      Assessment (+$350)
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
                      relevant pages and six months.
                    </p>
                    <p>
                      <strong>Optional Case Assessment.</strong>{" "}
                      {COMMERCIAL.optionalUpstreamIntake.note}
                    </p>
                    <p>
                      <strong>Extended scope bounds:</strong>{" "}
                      {b.extraProviderFee}; {b.continuationFee}.
                    </p>
                    <p>
                      <strong>Copy fees and rework:</strong>{" "}
                      {b.passThroughFees} {b.reworkCost}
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

        {/* Days 7 to 10 Baseline Gap Inventory */}
        <section className="band-paper">
          <div className="container">
            <div className="subpage-band-head">
              <h2>What arrives in Days 7 to 10 after matter admission</h2>
              <p>
                Before Milestone 1 clears, your office receives a Baseline
                Requirement and Gap Inventory across all five matters exposing
                incomplete vendor records, silent provider denials, missing
                itemization, and treatment gaps.
              </p>
            </div>
            <div className="subpage-well">
              <GapInventory />
            </div>
          </div>
        </section>

        {/* Navy Anchor Band: Catena carries vs. Your firm exclusively */}
        <section className="band-obsidian">
          <div className="container">
            <div className="subpage-band-head is-dark">
              <h2>What is included in the $1,000 fixed base vs. where Catena stops</h2>
              <p>{d.canonicalSummary}</p>
            </div>

            <div className="ownership-split-2">
              <div className="ownership-col ownership-col-catena">
                <div className="ownership-col-label">
                  Catena carries · Included in $1,000 fixed base
                </div>
                <ul className="ownership-list">
                  {d.components.map((c) => (
                    <li key={c.title}>
                      <strong>{c.title}</strong>
                      <span>{c.detail}</span>
                    </li>
                  ))}
                </ul>
                <p className="ownership-footnote">
                  {d.draftingToolAlternative}
                </p>
              </div>

              <div className="ownership-col ownership-col-firm">
                <div className="ownership-col-label">
                  Your firm exclusively · Attorney-owned advocacy
                </div>
                <ul className="ownership-list">
                  {d.attorneyStoppingPoints.map((p) => (
                    <li key={p.title}>
                      <strong>{p.title}</strong>
                      <span>{p.detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="subpage-dark-cta-row">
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
                className="text-link-on-dark"
                ctaName="founding_bottom_inspect"
                eventName="brief_inspection_clicked"
              >
                Inspect a simulated demand package
              </TrackedLink>
              <Link href="/demo/catenamonday" className="text-link-on-dark">
                Watch 3-min walkthrough: Ninety seconds on Monday
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
