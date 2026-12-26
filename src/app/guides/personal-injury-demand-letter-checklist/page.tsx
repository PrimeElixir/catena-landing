import type { Metadata } from "next";
import Link from "next/link";
import {
  GuideMobileToc,
  GuideToc,
  type GuideTocItem,
} from "@/components/GuideToc";
import {
  CopyTemplateButton,
  InteractiveStaffChecklist,
  PrintGuideButton,
} from "@/components/GuideToolActions";
import {
  GuideArticleTelemetry,
  GuideSampleLink,
} from "@/components/GuideTelemetry";
import { TrackedLink } from "@/components/RouteTelemetry";
import {
  COMPLETED_SCORECARD_ROWS,
  COPY_TEMPLATES,
  DRAFT_TOTALS_ROWS,
  GUIDE_1_META,
  ORTHO_JUNE_12_ROWS,
  SCORECARD_ROWS,
  TWO_WEEK_MEASURES,
} from "@/data/guide-demand-readiness";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  SITE_ORIGIN,
  SOCIAL_CARD_IMAGE,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: GUIDE_1_META.href,
  title: GUIDE_1_META.searchTitle,
  description: GUIDE_1_META.description,
  ogTitle: `${GUIDE_1_META.searchTitle} | Catena`,
  ogDescription: GUIDE_1_META.description,
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: "/" },
  { name: "Pre-Litigation Guides", path: "/guides" },
  { name: "Demand Letter Readiness", path: GUIDE_1_META.href },
]);

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: GUIDE_1_META.title,
  alternativeHeadline: GUIDE_1_META.subtitle,
  description: GUIDE_1_META.description,
  url: `${SITE_ORIGIN}${GUIDE_1_META.href}`,
  mainEntityOfPage: `${SITE_ORIGIN}${GUIDE_1_META.href}`,
  datePublished: GUIDE_1_META.publishedDate,
  dateModified: GUIDE_1_META.publishedDate,
  image: `${SITE_ORIGIN}${SOCIAL_CARD_IMAGE.url}`,
  author: {
    "@type": "Organization",
    name: "Catena",
    legalName: "Prime Elixir LLC d/b/a Catena",
    url: SITE_ORIGIN,
  },
  publisher: {
    "@type": "Organization",
    name: "Catena",
    legalName: "Prime Elixir LLC d/b/a Catena",
    url: SITE_ORIGIN,
  },
  audience: {
    "@type": "Audience",
    audienceType: "Personal injury pre-litigation managers, paralegals, and counsel",
  },
};

const GUIDE_TOC_ITEMS: readonly GuideTocItem[] = [
  {
    id: "why-demand-preparation-stalls",
    label: "1. Why demand preparation stalls",
  },
  {
    id: "scorecard",
    observeId: "audit-five-files",
    label: "2. Five-file audit scorecard",
  },
  {
    id: "two-week-tracking",
    label: "Two-week tracking log",
    indent: true,
  },
  {
    id: "handoff-decisions",
    label: "3. Two handoff decisions",
  },
  {
    id: "four-line-report",
    label: "Four-line manager report",
    indent: true,
  },
  {
    id: "worked-example",
    label: "4. Simulated Matter #2048",
  },
  {
    id: "completed-scorecard",
    label: "Completed scorecard (#2048 vs File B)",
    indent: true,
  },
  {
    id: "staff-checklist",
    label: "5. Staff handoff checklist",
  },
];

export default function DemandLetterReadinessGuidePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <GuideArticleTelemetry guide={GUIDE_1_META} />
      <main id="main-content" className="guide-article-main" tabIndex={-1}>
        <header className="guide-article-hero">
          <div className="container">
            <Link href="/guides" className="guide-back-link no-print">
              &larr; All Pre-Litigation Guides
            </Link>
            <p className="guide-byline">
              By Catena · Pre-Litigation Guide ·{" "}
              <time dateTime={GUIDE_1_META.publishedDate}>
                {GUIDE_1_META.publishedLabel}
              </time>
            </p>
            <h1>
              Demand Letter Readiness &mdash; A{" "}
              <span className="guide-nowrap">Five-File</span> Audit for Personal
              Injury Firms
            </h1>
            <p className="guide-subtitle">{GUIDE_1_META.subtitle}</p>

            <div
              className="guide-jump-bar no-print"
              aria-label="Guide quick navigation and tools"
            >
              <nav className="guide-jump-links" aria-label="Jump to guide tools">
                <a href="#scorecard" className="guide-jump-chip is-primary">
                  Blank scorecard
                </a>
                <a href="#staff-checklist" className="guide-jump-chip is-primary">
                  Staff checklist
                </a>
              </nav>
              <div className="guide-jump-print">
                <PrintGuideButton label="Print guide & templates" />
              </div>
            </div>

            <GuideMobileToc items={GUIDE_TOC_ITEMS} />
          </div>
        </header>

        <div className="guide-body-band">
          <div className="container guide-layout">
            <article className="guide-prose" data-guide-article-body>
              {/* Section 1 */}
              <section
                id="why-demand-preparation-stalls"
                className="guide-section"
                data-guide-section="why-demand-preparation-stalls"
              >
                <h2>1. Why demand preparation stalls</h2>
                <p>
                  Three demand letters are waiting on medical records. Two
                  members of your team have called the same provider. An
                  attorney has just asked where a figure in the medical specials
                  came from, and your paralegal needs to reopen the file to find
                  out.
                </p>
                <p>
                  <strong>
                    Which of those problems could your team have prevented?
                  </strong>
                </p>
                <p>
                  Before you add staff or change retrieval vendors, check what
                  happens between the first request and the handoff to counsel.
                  Can you tell when the next call was due and whether anyone
                  made it?
                </p>
                <p>
                  A charge without a source can send a second person back
                  through the chart. A return that nobody checks can sit in the
                  inbox while the draft waits.
                </p>
                <p>
                  When the retrieval vendor marks a request complete, ask the
                  drafter, &ldquo;If nothing else comes in today, what can
                  counsel review?&rdquo; Ask the person handling records,
                  &ldquo;What&rsquo;s missing, who asked for it and when will
                  you check again?&rdquo;
                </p>
                <p>
                  <strong>
                    A file can be ready for an interim draft while records are
                    still outstanding.
                  </strong>{" "}
                  The test is whether your team can show counsel what the
                  evidence supports today, what could change and who will follow
                  up. Sending the letter is a separate decision for counsel.
                </p>
              </section>

              {/* Section 2 */}
              <section id="audit-five-files" className="guide-section">
                <h2>2. Audit your last five files</h2>
                <p>
                  Take the last five consecutive personal injury files that
                  entered your drafting queue, including any still waiting.
                  Compare the original requests with the documents received,
                  then check the task log and draft history.
                </p>
                <p>
                  <strong>
                    Use five files to decide what deserves a larger review.
                  </strong>{" "}
                  They can&rsquo;t tell you how often a problem occurs across
                  the firm. Record &ldquo;unknown&rdquo; when the history is
                  incomplete. Use zero only when you can verify it.
                </p>

                <h3 id="scorecard">Look back at the file history</h3>
                <p>
                  As the pre-litigation manager, score one file at a time. Start
                  a timer when you open the first file. Record the minutes each
                  file takes and flag any field your system can&rsquo;t supply.
                  Use that first five-file total to plan the next review.
                </p>
                <p>
                  Copy this scorecard into your matter system. Count a missing
                  chart and bill from one provider as a single gap if they were
                  part of the same request.
                </p>

                <div
                  className="guide-print-unit"
                  data-print-unit="scorecard"
                  data-guide-section="scorecard"
                >
                  <header className="guide-print-unit-header">
                    <p className="guide-print-unit-kicker">
                      Catena · Pre-Litigation Guide · Blank Five-File Audit
                      Scorecard
                    </p>
                    <p className="guide-print-unit-title">
                      Demand Letter Readiness &mdash; Five-File Audit Scorecard
                    </p>
                    <p className="guide-print-unit-sub">
                      Score one file at a time. Count a missing chart and bill
                      from one provider as a single gap if they were part of the
                      same request. Not legal advice.
                    </p>
                  </header>

                  <div className="guide-tool-bar no-print">
                    <span className="guide-tool-meta">
                      Blank five-file audit scorecard
                    </span>
                    <div className="guide-tool-actions">
                      <CopyTemplateButton
                        templateKey="scorecard"
                        label="Copy scorecard"
                      />
                      <PrintGuideButton
                        label="Print scorecard"
                        scope="scorecard"
                      />
                    </div>
                  </div>
                  <div className="guide-scorecard-fields">
                    <strong>File reference</strong> ＿＿ ·{" "}
                    <strong>First handoff</strong> ＿＿ ·{" "}
                    <strong>Reviewed through</strong> ＿＿ ·{" "}
                    <strong>Reviewer</strong> ＿＿
                  </div>
                  <div className="guide-table-wrap has-toolbar is-stacked">
                    <table className="guide-table guide-table--stacked">
                      <thead>
                        <tr>
                          <th scope="col">Check</th>
                          <th scope="col">What to count</th>
                          <th scope="col">Your file</th>
                        </tr>
                      </thead>
                      <tbody>
                        {SCORECARD_ROWS.map((row) => (
                          <tr key={row.check}>
                            <td data-label="Check">{row.check}</td>
                            <td data-label="What to count">{row.whatToCount}</td>
                            <td data-label="Your file">
                              <div className="guide-fill-lines">
                                {row.yourFile.map((line) => (
                                  <span key={line}>{line}</span>
                                ))}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <p className="guide-print-unit-footer">
                    Catena ·
                    catenaos.com/guides/personal-injury-demand-letter-checklist
                  </p>
                </div>

                <div data-guide-section="two-week-tracking">
                  <h3 id="two-week-tracking">
                    Track two weeks of new files through closure
                  </h3>
                  <p>
                    Keep your current process in place. For two weeks, score every
                    file entering the drafting queue and open a log entry for each
                    gap. If a request predates the handoff, record its original
                    date.
                  </p>
                  <p>
                    The person who owns the gap logs each contact as it happens
                    and sets the next check. The drafter records when work stops
                    and resumes. As manager, review overdue checks and unassigned
                    items each day.
                  </p>
                  <p>
                    <strong>
                      The two weeks determine which files you include.
                    </strong>{" "}
                    Keep tracking every gap on those files until someone verifies
                    the return or closes the gap under the firm&rsquo;s
                    instructions. Record the closure date and reason. On day 15,
                    every open item still needs an owner and a next check.
                  </p>
                  <p>
                    If four files reach your desk with missing records, the first
                    question is &ldquo;Four out of how many?&rdquo; For that
                    period, divide the number of files with at least one missing
                    record at handoff by the number you could assess. Count each
                    file once. Report how many files had too little information to
                    score.
                  </p>

                  <div className="guide-table-wrap is-stacked">
                    <table className="guide-table guide-table--stacked">
                      <thead>
                        <tr>
                          <th scope="col">Measure</th>
                          <th scope="col">How to record it</th>
                        </tr>
                      </thead>
                      <tbody>
                        {TWO_WEEK_MEASURES.map((row) => (
                          <tr key={row.measure}>
                            <td data-label="Measure">{row.measure}</td>
                            <td data-label="How to record it">
                              {row.howToRecord}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <p>
                    These intervals can overlap. A four-day provider wait that
                    blocked drafting only on the last day counts as one day of
                    drafting delay. Adding the two figures would double-count that
                    day.
                  </p>

                  <details id="tracking-line" className="guide-disclosure" open>
                    <summary>Copy a tracking line for each gap</summary>
                    <div className="guide-disclosure-body">
                      <div className="guide-tool-actions no-print">
                        <CopyTemplateButton
                          templateKey="trackingLine"
                          label="Copy tracking line"
                        />
                      </div>
                      <pre className="guide-tracking-pre">
                        {COPY_TEMPLATES.trackingLine}
                      </pre>
                    </div>
                  </details>
                </div>
              </section>

              {/* Section 3 */}
              <section id="handoff-decisions" className="guide-section">
                <div data-guide-section="handoff-decisions">
                  <h2>3. Make two decisions at the handoff</h2>

                <div className="guide-decision-block">
                  <p className="guide-decision-kicker">Decision 1</p>
                  <h3>Can drafting continue?</h3>
                  <p>
                    For each missing item, name the sentence or number it could
                    change. A missing therapy note may affect one line in the
                    medical specials. A missing hospital chart may leave the
                    account of initial treatment incomplete. Under the
                    firm&rsquo;s instructions, draft the supported sections and
                    flag any passage that depends on the missing record.
                  </p>
                  <p>
                    Give counsel a dated subtotal. Pair each included charge with
                    its bill line and signed note so the attorney can check it
                    without asking staff to reconstruct the total.
                  </p>

                  <div className="guide-callout is-accent">
                    <p className="guide-callout-title">
                      Example request to counsel · Simulated Matter #2048
                    </p>
                    <p>
                      &ldquo;We can trace $9,640 in medical expenses today. The
                      hospital chart and facility bill are still outstanding. We
                      also held out one $220 therapy visit. Would you like an
                      interim draft with those gaps flagged, or should we wait for
                      the hospital record before drafting the treatment
                      history?&rdquo;
                    </p>
                  </div>

                  <div className="guide-decision-subpanel">
                    <h4>Three questions to take to counsel</h4>

                    <h5 className="guide-question-heading">
                      1. What decision comes due before the records arrive?
                    </h5>
                    <p>
                      An adjuster emails asking for updated medical bills by 3
                      p.m. Friday. The hospital&rsquo;s next check is Monday. Show
                      counsel the email, when it arrived, what is still missing
                      and any related date on the firm&rsquo;s calendar. Ask
                      counsel to confirm whether a separate deadline applies.
                    </p>
                    <p>
                      &ldquo;What, if anything, should we provide by Friday?
                      Should I prepare the verified bills for your review today
                      and call the hospital sooner?&rdquo; Record counsel&rsquo;s
                      direction, the person responsible and the time to confirm
                      completion.
                    </p>

                    <h5 className="guide-question-heading">
                      2. Which number belongs in the letter?
                    </h5>
                    <p>
                      Suppose a provider bills $1,000. The ledger shows a $300
                      adjustment, a $600 plan payment and a $50 patient payment.
                      That leaves $50 outstanding. The plan&rsquo;s statement
                      lists $100 as the patient&rsquo;s share. The ledger explains
                      the difference. The patient has already paid half.
                    </p>
                    <p>
                      Match the dates of service on the itemized bill, the{" "}
                      <a
                        href="https://www.cms.gov/initiatives/your-patient-rights/medical-bill-rights/get-help/guides-resources/read-explanation-benefits"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        explanation of benefits
                      </a>{" "}
                      and the provider&rsquo;s latest ledger. Give counsel the
                      billed amount, payments, adjustments and balance with their
                      sources. Ask which figure to use for this claim and how to
                      describe it. Keep the reconciliation in the file so the next
                      reviewer can reproduce the number.
                    </p>

                    <h5 className="guide-question-heading">
                      3. Does a lien or reimbursement notice change the draft or
                      require separate follow-up?
                    </h5>
                    <p>
                      Identify who sent the notice, which visits it covers, the
                      date of the balance and any response deadline. Compare the
                      itemized list with the treatment timeline. Flag an unrelated
                      visit or a charge that appears twice and attach the source
                      pages.
                    </p>
                    <p>
                      For example,{" "}
                      <a
                        href="https://www.cms.gov/medicare/coordination-benefits-recovery/attorney-services/conditional-payment-information"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Medicare describes the amount in a conditional payment
                        letter as interim
                      </a>
                      . Read the actual notice for each payer. Ask counsel,
                      &ldquo;Can we send while we verify the balance? Does the
                      disputed entry change the letter, and who should respond by
                      the deadline?&rdquo; Give the follow-up an owner and a date
                      even if counsel clears the draft.
                    </p>
                  </div>
                </div>

                <div className="guide-decision-block">
                  <p className="guide-decision-kicker">Decision 2</p>
                  <h3>Who owns the next check?</h3>
                  <p>
                    Assign every open item an owner and a next check date now. If
                    the drafter can check a portal faster than they can brief a
                    colleague, keep that check with the drafter.
                  </p>
                  <p>
                    Suppose two of the five files show the same breakdown. Staff
                    unknowingly requested the same record twice, or a draft sat
                    because each person thought the other would call. Look for
                    that pattern in the two-week log. If it recurs, try keeping
                    the same person responsible from request through verification
                    or closure.
                  </p>
                  <p>
                    For the trial, take the next two weeks of new files and follow
                    their gaps through closure. Compare like with like, such as
                    missing therapy notes in both groups. Divide the total staff
                    minutes for those gaps by the number of gaps in each group.
                    While any are still open, report their number and age and
                    treat the comparison as provisional.
                  </p>
                  <p>
                    <strong>
                      Keep the change if it takes fewer staff minutes per gap,
                      drafts reach counsel just as promptly and no scheduled
                      checks are missed.
                    </strong>{" "}
                    If you have too few comparable gaps, collect another group
                    before deciding.
                  </p>
                </div>
                </div>

                <div
                  className="guide-report-block"
                  data-guide-section="four-line-report"
                >
                  <p className="guide-decision-kicker is-report">
                    Handoff summary
                  </p>
                  <h3 id="four-line-report">
                    Give the supervising attorney or owner a four-line report
                  </h3>
                  <div className="guide-tool-bar no-print">
                    <span className="guide-tool-meta">
                      Four-line status report template
                    </span>
                    <div className="guide-tool-actions">
                      <CopyTemplateButton
                        templateKey="fourLineReport"
                        label="Copy four-line report"
                      />
                    </div>
                  </div>
                  <blockquote className="guide-quote-card has-toolbar">
                    <p>
                      <strong>Blocked work</strong> · ＿＿ of ＿＿ drafts stopped
                      at ＿＿ for ＿＿.
                    </p>
                    <p>
                      <strong>Amounts at issue</strong> · $＿＿ held out and $＿＿
                      still unsupported in drafts.
                    </p>
                    <p>
                      <strong>Follow-up</strong> · ＿＿ checks late or missed.
                      ＿＿ will ＿＿ by ＿＿.
                    </p>
                    <p>
                      <strong>Decision needed</strong> · We recommend ＿＿ because
                      ＿＿. We need a decision by ＿＿.
                    </p>
                  </blockquote>
                </div>
              </section>

              {/* Section 4 */}
              <section id="worked-example" className="guide-section">
                <div data-guide-section="worked-example">
                  <h2>4. How one draft moved forward with two open requests</h2>

                <div className="guide-callout is-sim">
                  <p className="guide-callout-title">
                    Simulated Matter #2048 · April–August 2025
                  </p>
                  <p>All providers, events and figures are fictional.</p>
                  <p>
                    This example shows how Catena&rsquo;s proposed
                    pre-litigation service would work for a personal injury
                    firm. Catena handles provider follow-up, its reviewer
                    matches charges to signed records and its drafter prepares
                    the demand letter for counsel.
                  </p>
                  <p>
                    In this example, &ldquo;verified&rdquo; means the reviewer
                    matched a bill line to a signed record under the
                    firm&rsquo;s policy. That check alone doesn&rsquo;t
                    establish medical necessity, what the client owes or what
                    can be recovered.
                  </p>
                  <p>
                    <strong>This firm&rsquo;s follow-up rules</strong>
                  </p>
                  <p>
                    For hospital records, Catena contacts the provider again
                    within <strong>14 business days</strong> of each outbound
                    contact. If the request stays open, Catena escalates to the
                    supervisor on the first business day more than 60 calendar
                    days after resubmission.
                  </p>
                  <p>
                    For a missing treatment note during demand preparation,
                    Catena checks on <strong>business days 3, 6 and 10</strong>{" "}
                    after the request. This simulated firm counts weekdays
                    starting the day after contact and excludes May 26 and July
                    4.
                  </p>
                </div>

                <p>
                  On August 10, counsel asked Catena for an interim draft and
                  withheld approval to send it. Two requests remained open. A
                  third had already changed what Catena could verify.
                </p>

                <h3>Orthopedics · Same balance, better evidence</h3>
                <p>
                  Alder Creek Orthopedics sent a $4,200 balance statement with
                  no service dates, codes or line items. On August 4, Catena
                  asked billing for an itemized bill. It arrived August 6. By
                  August 7, the reviewer had matched all 14 lines to signed
                  records.
                </p>
                <p>
                  Now the drafter could show counsel the charges for June 12.
                </p>

                <div className="guide-table-wrap is-stacked">
                  <table className="guide-table guide-table--stacked">
                    <thead>
                      <tr>
                        <th scope="col">June 12 · Bill B-B1</th>
                        <th scope="col">Charge</th>
                        <th scope="col">Supporting record</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ORTHO_JUNE_12_ROWS.map((row) => (
                        <tr
                          key={row.item}
                          className={row.isTotal ? "is-total-row" : undefined}
                        >
                          <td data-label="June 12 · Bill B-B1">{row.item}</td>
                          <td data-label="Charge" className="is-num">
                            {row.charge}
                          </td>
                          <td data-label="Supporting record">{row.record}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p>
                  The itemized bill replaced the balance statement in the total.
                </p>

                <h3>Physical therapy · A complete bill and a missing note</h3>
                <p>
                  Briarwood Physical Therapy billed $220 for July 19. The signed
                  notes jumped from July 14 to July 28. Catena already had the
                  itemized bill. On August 5, Catena requested the signed July
                  19 treatment note.
                </p>
                <p>Eleven of the twelve visits had signed notes.</p>
                <p className="guide-formula">
                  $2,715 billed &minus; $75 missed-visit fee &minus; $220 held
                  for the missing note = $2,420 verified.
                </p>
                <p>
                  Catena followed up on{" "}
                  <strong>August 8, August 13 and August 19</strong>. All three
                  checks fell on their due dates. No signed note arrived. On
                  August 20, 15 calendar days after the request, Catena closed
                  it under the firm&rsquo;s instructions.
                </p>
                <p>
                  The $220 stayed out of both drafts. The firm&rsquo;s
                  disbursement lead took responsibility for checking the
                  combined $295 balance. Whether the client owed anything
                  remained open.
                </p>

                <h3>Hospital · What changed between drafts?</h3>
                <p>
                  On <strong>April 14</strong>, Catena requested
                  Lindenwood&rsquo;s emergency department chart and facility
                  bill. Catena made the first status check on{" "}
                  <strong>May 2</strong>. On May 12 the hospital rejected the
                  authorization because an initial was missing from the
                  sensitive-records section. The firm supplied a corrected
                  authorization on May 19. Catena resubmitted it on{" "}
                  <strong>May 20</strong>.
                </p>
                <p>
                  <strong>What did Catena miss?</strong> Catena owned retrieval.
                  It should have checked the authorization against the
                  hospital&rsquo;s requirements before the first submission. The
                  file doesn&rsquo;t identify who left the field blank. Of the
                  36 days from opening to resubmission, 28 passed before the
                  rejection and eight between rejection and resubmission. The
                  history can&rsquo;t tell us how much sooner a complete request
                  would have cleared.
                </p>
                <p>
                  The hospital reported a scanning backlog when Catena checked
                  on <strong>June 10 and June 30</strong>. The 60th calendar day
                  after resubmission fell on Saturday, July 19. On{" "}
                  <strong>Monday, July 21</strong>, Catena escalated to the
                  hospital&rsquo;s records supervisor.
                </p>
                <p>
                  On <strong>August 8</strong>, Catena checked with the
                  supervisor and flagged the gap for the firm. Count one
                  provider contact. The internal alert and counsel&rsquo;s
                  August 10 instructions add none. On <strong>August 25</strong>
                  , Catena escalated to the records director.
                </p>
                <p>
                  Both documents arrived <strong>August 27</strong>. The
                  reviewer matched the three charges to the chart and checked
                  that the facility bill was separate from the ambulance bill.
                  The three lines added $1,680 + $1,540 + $200 ={" "}
                  <strong>$3,420</strong>.
                </p>

                <div className="guide-table-wrap is-stacked">
                  <table className="guide-table guide-table--stacked">
                    <thead>
                      <tr>
                        <th scope="col">Draft for counsel</th>
                        <th scope="col">What Catena could verify</th>
                        <th scope="col">Verified medical expenses</th>
                      </tr>
                    </thead>
                    <tbody>
                      {DRAFT_TOTALS_ROWS.map((row) => (
                        <tr key={row.draft}>
                          <td data-label="Draft for counsel">{row.draft}</td>
                          <td data-label="What Catena could verify">
                            {row.verifiedScope}
                          </td>
                          <td
                            data-label="Verified medical expenses"
                            className="is-num"
                          >
                            <strong>{row.total}</strong>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p>
                  Counsel still had to set the demand amount, complete the terms
                  and decide on release. Deciding whether to send a demand
                  letter stays separate from the client&rsquo;s decision on
                  settlement.
                </p>
                </div>

                <div data-guide-section="completed-scorecard">
                  <h3 id="completed-scorecard">
                    What the scorecard tells a manager
                  </h3>
                <p>
                  The scorecard for #2048 covers the August 10 handoff and
                  follow-ups through August 28. File B is a separate fictional
                  example from June 2025. Use the same checks whether your firm
                  or a vendor handles retrieval.
                </p>

                <div className="guide-table-wrap is-stacked">
                  <table className="guide-table guide-table--stacked">
                    <thead>
                      <tr>
                        <th scope="col">Check</th>
                        <th scope="col">Simulated Matter #2048</th>
                        <th scope="col">Simulated File B</th>
                      </tr>
                    </thead>
                    <tbody>
                      {COMPLETED_SCORECARD_ROWS.map((row) => (
                        <tr key={row.check}>
                          <td data-label="Check">{row.check}</td>
                          <td data-label="Simulated Matter #2048">
                            {"matter2048Parts" in row ? (
                              <>
                                {row.matter2048Parts.map((part, idx) => (
                                  <span key={idx}>
                                    {idx > 0 && <br />}
                                    {part.lead && <strong>{part.lead}</strong>}
                                    {part.body}
                                  </span>
                                ))}
                              </>
                            ) : (
                              row.matter2048
                            )}
                          </td>
                          <td data-label="Simulated File B">
                            {"fileBParts" in row ? (
                              <>
                                {row.fileBParts.map((part, idx) => (
                                  <span key={idx}>
                                    {idx > 0 && <br />}
                                    {part.lead && <strong>{part.lead}</strong>}
                                    {part.body}
                                    {"strongTail" in part && part.strongTail && (
                                      <strong>{part.strongTail}</strong>
                                    )}
                                    {"afterTail" in part && part.afterTail}
                                  </span>
                                ))}
                              </>
                            ) : (
                              <>
                                {"fileBLead" in row && row.fileBLead && (
                                  <strong>{row.fileBLead}</strong>
                                )}
                                {row.fileB}
                              </>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p>
                  <strong>Would you reassign the therapy follow-up?</strong> In
                  #2048, Catena followed up three times while drafting
                  continued. The hospital bill explains the entire increase. The
                  $220 remained excluded. Keep the therapy assignment. Change
                  the first step of the hospital request. Have the sender check
                  the provider&rsquo;s required signatures and initials before
                  submission.
                </p>
                <p>
                  Eighteen calendar days passed between drafts. The file
                  doesn&rsquo;t say how many of those days, if any, the drafter
                  spent waiting. That&rsquo;s why the log asks which step
                  actually stopped.
                </p>
                <p>
                  <strong>What would you fix in File B today?</strong> Trace the
                  $680 to the itemized bill and supporting record before the
                  draft reaches counsel. If you can&rsquo;t, remove it from the
                  draft, recalculate the subtotal and flag the missing support
                  in the handoff. Assign one person to obtain the bill. Have
                  them record the outcome of the late June 13 call and set the
                  next check. A dated reminder still needs someone responsible
                  for acting on it.
                </p>
                <p>
                  <strong>
                    Do a duplicate call and a late check justify changing the
                    workflow?
                  </strong>{" "}
                  Check the two-week log first. If staff repeatedly call because
                  they can&rsquo;t see the last contact, try a shared log. If
                  late checks cluster around handoffs, check that the receiving
                  person accepted the task. One file alone gives you too little
                  evidence to reassign the work.
                </p>
                <p className="guide-source-note">
                  Source for #2048 · Catena&rsquo;s simulated August 28 review
                  packet. See the retrieval history on page 5, totals on page 7
                  and supporting excerpts on pages 8&ndash;10.
                </p>
                </div>
              </section>

              {/* Section 5 */}
              <section
                id="staff-checklist"
                className="guide-section"
                data-guide-section="staff-checklist"
              >
                <h2>5. Give your team a checklist they can use</h2>
                <p>
                  Copy this into your matter system for the person reviewing
                  each provider return. Ask the drafter to trace one charge
                  before accepting the handoff.
                </p>

                <div className="guide-print-unit" data-print-unit="checklist">
                  <header className="guide-print-unit-header">
                    <p className="guide-print-unit-kicker">
                      Catena · Pre-Litigation Guide · Staff Handoff Checklist
                    </p>
                    <p className="guide-print-unit-title">
                      Demand Letter Readiness &mdash; Staff Handoff Checklist
                    </p>
                    <p className="guide-print-unit-sub">
                      For the person reviewing each provider return. Ask the
                      drafter to trace one charge before accepting the handoff.
                      Not legal advice.
                    </p>
                  </header>

                  <InteractiveStaffChecklist />

                  <h3>One handoff line per open item</h3>
                  <blockquote className="guide-quote-card">
                    <p>
                      Provider and service date &hellip; · Bill line and amount
                      &hellip; · Missing evidence &hellip; · Include or hold
                      &hellip; · Owner &hellip; · Last action &hellip; · Next
                      check &hellip; · Escalate or close when &hellip;
                    </p>
                  </blockquote>

                  <p className="guide-print-unit-footer">
                    Catena ·
                    catenaos.com/guides/personal-injury-demand-letter-checklist
                  </p>
                </div>

                <h3>Example entry based on the August 19 history</h3>
                <blockquote className="guide-quote-card">
                  <p>
                    Briarwood PT, July 19 · D-B1, $220 · Signed visit note
                    missing · Keep $220 outside verified subtotal · Catena ·
                    Third follow-up August 19 · Check August 20 for the note,
                    then apply the firm&rsquo;s closure rule if still missing.
                  </p>
                </blockquote>

                <p>
                  Take one draft marked &ldquo;waiting on records&rdquo; and ask
                  the team to fill in the blanks.
                </p>

                <div className="guide-callout is-accent">
                  <p>
                    <strong>
                      &ldquo;We can draft ＿＿ today. We&rsquo;re holding ＿＿
                      because ＿＿. The next person to check is ＿＿ on
                      ＿＿.&rdquo;
                    </strong>
                  </p>
                </div>
              </section>

              {/* Closing Reader Path */}
              <aside className="guide-closing-panel" aria-label="Try the simulated handoff">
                <h2>Try the handoff on the simulated file</h2>
                <p>
                  <GuideSampleLink
                    href="/records-to-demand"
                    placement="article_closing_inline"
                  >
                    Open the August 10 sample
                  </GuideSampleLink>{" "}
                  and select <strong>Gaps &rarr; #BV-07</strong>. Find the July
                  19 charge and trace how Catena arrived at $2,420. Could a
                  second person explain the subtotal without calling the
                  provider again?
                </p>
                <p>
                  For a guided review, choose{" "}
                  <strong>Book a walkthrough</strong> at the top of the sample.
                  Leave client and matter details out of your request.
                </p>

                <div className="guide-closing-actions no-print">
                  <GuideSampleLink
                    href="/records-to-demand"
                    className="btn-primary"
                    placement="article_closing_cta"
                  >
                    Open the August 10 sample
                  </GuideSampleLink>
                  <TrackedLink
                    href="/conversation?intent=walkthrough"
                    className="text-link"
                    ctaName="guide_1_walkthrough"
                    eventName="walkthrough_cta_clicked"
                  >
                    Book a walkthrough
                  </TrackedLink>
                </div>

                <p className="guide-closing-boundary">
                  Catena&rsquo;s proposed service can{" "}
                  <Link href="/coexistence">
                    work alongside your retrieval vendor
                  </Link>
                  . Your firm sets the follow-up rules and keeps client calls,
                  legal judgment and release decisions.
                </p>
              </aside>

              <nav
                className="guide-bottom-nav no-print"
                aria-label="Guide return navigation"
              >
                <Link href="/guides" className="guide-back-link">
                  &larr; Back to all Pre-Litigation Guides
                </Link>
                <PrintGuideButton label="Print this guide" />
              </nav>
            </article>

            {/* Sticky Desktop Rail */}
            <aside
              className="guide-toc-rail no-print"
              aria-label="On this page"
            >
              <p className="guide-toc-title">On this page</p>
              <GuideToc items={GUIDE_TOC_ITEMS} />
              <hr className="guide-toc-divider" />
              <div className="guide-toc-actions">
                <CopyTemplateButton
                  templateKey="scorecard"
                  label="Copy scorecard"
                />
                <CopyTemplateButton
                  templateKey="staffChecklist"
                  label="Copy checklist"
                />
                <PrintGuideButton label="Print guide" />
                <Link href="/guides" className="guide-back-link" style={{ marginBottom: 0, marginTop: "0.35rem" }}>
                  &larr; All guides
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </>
  );
}
