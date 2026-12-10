import type { Metadata } from "next";
import Link from "next/link";
import { GapInventory } from "@/components/GapInventory";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";
import { COMMERCIAL } from "@/data/commercial";

export const metadata: Metadata = {
  title: "Founding Program | Five Backlogged or Stalled Matters",
  description:
    "Start with five backlogged or stalled tort-state pre-suit matters at $1,000 fixed per matter (complete draft demand included) on 30/30/40 delivery-earned milestones with zero automatic renewal.",
  alternates: { canonical: "/founding-firms" },
};

export default function FoundingFirmsPage() {
  const b = COMMERCIAL.scopeBounds;
  const d = COMMERCIAL.demandPackageDeliverable;
  const scopeRows = [
    [
      "Standard scope per matter",
      `${b.matterType}; ${b.claimants}, ${b.incidents}, ${b.providersIncluded}, ${b.pagesIncluded}, ${b.durationIncluded}. ${b.renewalPolicy}.`,
    ],
    [
      "Extended scope bounds",
      `${b.extraProviderFee}; ${b.continuationFee}.`,
    ],
    [
      "Copy fees and rework",
      `${b.passThroughFees} ${b.reworkCost}`,
    ],
    [
      `${COMMERCIAL.optionalUpstreamIntake.name} (${COMMERCIAL.optionalUpstreamIntake.fee})`,
      COMMERCIAL.optionalUpstreamIntake.note,
    ],
  ];

  return (
    <>
      <RouteTelemetry route="founding-cohort" />
      <main id="main-content" tabIndex={-1}>
        <section className="hero-section">
          <div
            className="container split-grid"
            style={{ alignItems: "center" }}
          >
            <div className="hero-left">
              <h1>Start with five backlogged or stalled matters.</h1>
              <p className="hero-subcopy">
                Receive a complete attorney-ready demand package in your
                firm&apos;s format (supported by treatment follow-through,
                records and itemized-bill retrieval, readiness checks,
                page-cited chronology and timeline, reconciled specials,
                exhibits, and explicit gaps) at{" "}
                <span className="data-mono">$1,000</span> fixed per matter. Firms
                using their own drafting tool receive the clean reconciled
                packet.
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
                <span className="cta-friction-note">
                  {COMMERCIAL.firstCallNote}
                </span>
                <p
                  className="muted"
                  style={{ fontSize: "var(--text-sm)", maxWidth: "52ch" }}
                >
                  {COMMERCIAL.selectionTimingNote}
                </p>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "1.25rem",
                    marginTop: "0.25rem",
                  }}
                >
                  <TrackedLink
                    href="/records-to-demand"
                    className="text-link-quiet"
                    ctaName="founding_inspect_brief"
                    eventName="brief_inspection_clicked"
                  >
                    Inspect a simulated demand package
                  </TrackedLink>
                  <TrackedLink
                    href="/conversation?intent=loi"
                    className="text-link-quiet"
                    ctaName="founding_loi"
                    eventName="loi_cta_clicked"
                  >
                    Request 1-Page Founding LOI
                  </TrackedLink>
                </div>
              </div>
            </div>

            <div className="panel-surface">
              <h3>Cohort 1 engagement terms</h3>
              <table className="editorial-table" style={{ marginTop: "0.75rem" }}>
                <tbody>
                  <tr>
                    <td>Batch size &amp; scope</td>
                    <td>
                      <span className="data-mono">
                        {COMMERCIAL.foundingBatchCount} matters (
                        {COMMERCIAL.foundingBatchTotalFormatted} total)
                      </span>
                      <br />
                      <span
                        className="muted"
                        style={{ fontSize: "var(--text-sm)" }}
                      >
                        Tort-state pre-suit bodily injury · 1 claimant, 1
                        incident
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td>Base fee</td>
                    <td className="data-mono">
                      {COMMERCIAL.fixedBaseFeeFormatted} / matter (
                      {COMMERCIAL.postCohort1FeeFormatted}
                      {"\u00A0"}post{"\u2011"}Cohort{"\u00A0"}1)
                      <br />
                      <span
                        style={{
                          fontFamily: "var(--font-sans)",
                          color: "var(--ink-primary)",
                        }}
                      >
                        Complete draft demand included (or clean reconciled
                        packet for your drafting tool)
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td>Reorder protection</td>
                    <td>
                      <span className="data-mono">
                        {COMMERCIAL.reorderLockMonths}-month{" "}
                        {COMMERCIAL.fixedBaseFeeFormatted} rate lock
                      </span>
                      <br />
                      <span
                        className="muted"
                        style={{ fontSize: "var(--text-sm)" }}
                      >
                        Runs for 12 months from first live matter admission
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td>Billing structure</td>
                    <td className="data-mono">30 / 30 / 40 delivery milestones</td>
                  </tr>
                  <tr>
                    <td>Renewal policy</td>
                    <td>No automatic renewal. Paid founding engagement.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Qualifying Matters, File 1 Handoff & Buyer Offset Math */}
        <section className="band-paper-alt">
          <div className="container split-grid">
            <div>
              <h2>Which five files qualify &amp; how file one moves</h2>
              <p style={{ marginTop: "1.15rem" }}>
                Select tort-state, single-claimant, single-incident bodily
                injury files currently sitting behind paralegal turnover, delayed
                medical records, or unverified billing summaries.
              </p>
              <div
                className="panel-surface"
                style={{ marginTop: "1.25rem", padding: "1.25rem" }}
              >
                <h3>How file one moves</h3>
                <p
                  className="muted"
                  style={{ marginTop: "0.45rem", fontSize: "var(--text-sm)" }}
                >
                  {COMMERCIAL.fileOneHandoffNote}
                </p>
                <p
                  className="muted"
                  style={{ marginTop: "0.45rem", fontSize: "var(--text-sm)" }}
                >
                  Clio is first in the production connector plan; broader CMS
                  coexistence runs through agreed intake, status updates, and
                  portable packet returns without claiming native integration on
                  every system today.
                </p>
              </div>
              <div
                className="two-col-rule-list"
                style={{ gridTemplateColumns: "1fr", marginTop: "1.5rem" }}
              >
                {scopeRows.map(([title, desc]) => (
                  <div
                    key={title}
                    className="rule-row"
                    style={{ borderRight: 0, paddingLeft: 0 }}
                  >
                    <h3>{title}</h3>
                    <p>{desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2>Why drafting buyers inspect the actual letter</h2>
              <p style={{ marginTop: "1.15rem" }}>
                {COMMERCIAL.buyerOffset.summary}
              </p>
              <p
                className="muted"
                style={{ marginTop: "0.75rem", fontSize: "var(--text-sm)" }}
              >
                Before committing a batch, read the outward August 10 draft
                alongside its verified billing ledger so your attorney can judge
                prose quality, page-level citations, and how internal audit
                notes stay out of carrier copy.{" "}
                <TrackedLink
                  href="/records-to-demand"
                  className="text-link-quiet"
                  ctaName="founding_offset_inspect"
                  eventName="brief_inspection_clicked"
                >
                  Inspect a simulated demand package
                </TrackedLink>
                .
              </p>
              <table className="editorial-table">
                <colgroup>
                  <col style={{ width: "38%" }} />
                  <col style={{ width: "31%" }} />
                  <col style={{ width: "31%" }} />
                </colgroup>
                <thead>
                  <tr>
                    <th>Comparison term</th>
                    <th>Standalone demand tool</th>
                    <th>Catena Cohort 1</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Base fee per matter</td>
                    <td className="data-mono">$500 to $800</td>
                    <td className="data-mono">$1,000 fixed</td>
                  </tr>
                  <tr>
                    <td>Records &amp; itemized bill chasing</td>
                    <td>Left to firm paralegals</td>
                    <td>Included end{"\u2011"}to{"\u2011"}end</td>
                  </tr>
                  <tr>
                    <td>Unverified balance summary audit</td>
                    <td>Drafts on uploaded folder</td>
                    <td>Rejected before counting</td>
                  </tr>
                  <tr>
                    <td>Client treatment check{"\u2011"}ins</td>
                    <td>None</td>
                    <td>Zero{"\u2011"}PHI dynamic capture</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Days 7 to 10 After Matter Admission */}
        <section className="band-paper">
          <div className="container">
            <h2>
              What arrives in Days 7 to 10 after matter admission
            </h2>
            <p className="muted" style={{ marginTop: "1rem" }}>
              Within Days 7 to 10 after matter admission (before Milestone 1
              clears), your office receives a Baseline Requirement and Gap
              Inventory across all five matters exposing incomplete vendor
              records, silent provider denials, missing itemized itemization, and
              treatment gaps.
            </p>
            <div className="glance-well">
              <GapInventory />
            </div>
          </div>
        </section>

        {/* Dark Anchor Band: 30 / 30 / 40 Milestones & Ending Rules */}
        <section className="band-obsidian">
          <div className="container">
            <h2>
              What is included in the $1,000 fixed base fee vs. where Catena
              stops
            </h2>
            <p className="muted" style={{ marginTop: "1rem" }}>
              {d.canonicalSummary}
            </p>
            <div
              className="three-col-ledger two-col-obsidian-ledger"
              style={{
                borderTopColor: "var(--border-obsidian)",
                borderBottomColor: "var(--border-obsidian)",
              }}
            >
              <div
                className="three-col-cell"
                style={{
                  borderRightColor: "var(--border-obsidian)",
                  paddingLeft: 0,
                }}
              >
                <h3>{d.includedHeadline}</h3>
                <ul className="deliverable-component-list">
                  {d.components.map((c) => (
                    <li key={c.title}>
                      <strong style={{ color: "var(--ink-on-dark)" }}>
                        {c.title}:
                      </strong>{" "}
                      <span className="muted">{c.detail}</span>
                    </li>
                  ))}
                </ul>
                <p
                  className="muted"
                  style={{ marginTop: "0.75rem", fontSize: "var(--text-sm)" }}
                >
                  {d.draftingToolAlternative}
                </p>
              </div>
              <div className="three-col-cell" style={{ borderRight: 0 }}>
                <h3>{d.attorneyStoppingLineHeadline}</h3>
                <ul className="deliverable-component-list">
                  {d.attorneyStoppingPoints.map((p) => (
                    <li key={p.title}>
                      <strong style={{ color: "var(--ink-on-dark)" }}>
                        {p.title}:
                      </strong>{" "}
                      <span className="muted">{p.detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <h2 style={{ marginTop: "3.5rem" }}>
              Earned across 30 / 30 / 40 verified milestones
            </h2>
            <p className="muted" style={{ marginTop: "1rem" }}>
              Calendar time alone earns nothing. Catena collects milestones only
              as verified deliverables clear, with any Catena-caused rework
              repaired at no cost and ABA Op. 512 / Texas Op. 706 line-item
              billing.
            </p>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>Milestone</th>
                  <th>Trigger</th>
                  <th>Verified deliverable</th>
                  <th>Protection rule</th>
                </tr>
              </thead>
              <tbody>
                {COMMERCIAL.milestones.map((m) => (
                  <tr key={m.index}>
                    <td className="data-mono">
                      {m.share} ({m.amount})
                    </td>
                    <td>
                      <strong>{m.title}</strong>
                      <br />
                      <span
                        className="muted"
                        style={{ fontSize: "var(--text-sm)" }}
                      >
                        {m.timing}
                      </span>
                    </td>
                    <td>{m.deliverable}</td>
                    <td
                      className="muted"
                      style={{ fontSize: "var(--text-sm)" }}
                    >
                      {m.rule}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div
              style={{
                marginTop: "2.25rem",
                padding: "1.5rem",
                border: "1px solid var(--border-obsidian)",
                backgroundColor: "var(--bg-obsidian-raised)",
                borderRadius: "var(--radius-sharp)",
              }}
            >
              <h3 style={{ color: "var(--ink-on-dark)" }}>
                {COMMERCIAL.endingAndMonth6Rule.headline}
              </h3>
              <p
                className="muted"
                style={{ marginTop: "0.65rem", maxWidth: "72ch" }}
              >
                {COMMERCIAL.endingAndMonth6Rule.body}
              </p>
            </div>

            <div
              style={{
                marginTop: "2rem",
                paddingTop: "1.5rem",
                borderTop: "1px solid var(--border-obsidian)",
              }}
            >
              <h3 style={{ color: "var(--ink-on-dark)" }}>
                Founder-led Cohort 1 &amp; LOI notice
              </h3>
              <p
                className="muted"
                style={{ marginTop: "0.5rem", maxWidth: "74ch" }}
              >
                Every Cohort 1 engagement is led directly by Brian McLeod (
                {COMMERCIAL.contractingParty}), former Director of Engineering in
                Payments at Disney Streaming with prior engineering leadership
                at Payspan healthcare payment networks, bringing payment-grade
                auditability to pre-litigation case readiness.
              </p>
              <p
                className="muted"
                style={{ marginTop: "0.65rem", maxWidth: "74ch" }}
              >
                {COMMERCIAL.loiDisclosure} {COMMERCIAL.loiReadinessNote}
              </p>
            </div>

            <div
              style={{
                marginTop: "2.25rem",
                display: "flex",
                flexWrap: "wrap",
                gap: "1.25rem",
                alignItems: "center",
              }}
            >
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
                className="text-link-quiet"
                ctaName="founding_bottom_inspect"
                eventName="brief_inspection_clicked"
              >
                Inspect a simulated demand package
              </TrackedLink>
              <Link href="/demo/catenamonday" className="text-link-quiet">
                Watch 3-min walkthrough: Ninety seconds on Monday
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
