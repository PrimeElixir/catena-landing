import type { Metadata } from "next";
import Link from "next/link";
import { GuideFiveFileTimeline } from "@/components/GuideFiveFileTimeline";
import {
  GuideStepSequence,
  type GuideStepItem,
} from "@/components/GuideStepSequence";
import {
  GuideMobileToc,
  GuideToc,
  type GuideTocItem,
} from "@/components/GuideToc";
import { GuideArticleTelemetry } from "@/components/GuideTelemetry";
import {
  CopyTemplateButton,
  PrintGuideButton,
} from "@/components/GuideToolActions";
import {
  ATTORNEY_UPDATE_LINES,
  FIVE_FILES_MORNING_ROWS,
  GUIDE_2_COPY_TEMPLATES,
  GUIDE_2_META,
  HANDOFF_CHECKLIST_ROWS,
} from "@/data/guide-file-handoff";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  SITE_ORIGIN,
  SOCIAL_CARD_IMAGE,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: GUIDE_2_META.href,
  title: GUIDE_2_META.searchTitle,
  description: GUIDE_2_META.description,
  ogTitle: `${GUIDE_2_META.searchTitle} | Catena`,
  ogDescription: GUIDE_2_META.description,
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: "/" },
  { name: "Pre-Litigation Guides", path: "/guides" },
  { name: "Personal Injury File Handoff Checklist", path: GUIDE_2_META.href },
]);

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: GUIDE_2_META.title,
  alternativeHeadline: GUIDE_2_META.subtitle,
  description: GUIDE_2_META.description,
  url: `${SITE_ORIGIN}${GUIDE_2_META.href}`,
  mainEntityOfPage: `${SITE_ORIGIN}${GUIDE_2_META.href}`,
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
    audienceType:
      "Personal injury pre-litigation managers, paralegals, and counsel",
  },
};

const GUIDE_2_STEPS: readonly GuideStepItem[] = [
  {
    number: "1",
    id: "find-the-promises",
    label: "Find the promises",
    hint: "Before dividing the work",
  },
  {
    number: "2",
    id: "handoff-checklist",
    label: "Check each open item",
    hint: "Eight fields per item",
  },
  {
    number: "3",
    id: "five-files-example",
    label: "Review five files",
    hint: "One simulated morning",
  },
  {
    number: "4",
    id: "attorney-update",
    label: "Update the attorney",
    hint: "Four-line open summary",
  },
];

const GUIDE_2_TOC_ITEMS: readonly GuideTocItem[] = [
  {
    id: "find-the-promises",
    label: "1. Find the promises",
  },
  {
    id: "handoff-checklist",
    label: "2. Per-item handoff checklist",
  },
  {
    id: "five-files-example",
    label: "3. Five files on the same morning",
  },
  {
    id: "attorney-update",
    label: "4. Supervising attorney update",
  },
];

export default function FileHandoffChecklistGuidePage() {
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
      <GuideArticleTelemetry guide={GUIDE_2_META} />
      <main
        id="main-content"
        className="guide-article-main guide-handoff-print"
        tabIndex={-1}
      >
        <header className="guide-article-hero">
          <div className="container">
            <div className="guide-hero-top-row">
              <div>
                <Link href="/guides" className="guide-back-link no-print">
                  &larr; All Pre-Litigation Guides
                </Link>
                <p className="guide-byline">By Catena · Pre-Litigation Guide</p>
              </div>
              <div className="guide-jump-print no-print">
                <PrintGuideButton label="Print guide & checklist" />
              </div>
            </div>
            <h1>{GUIDE_2_META.title}</h1>
            <p className="guide-subtitle">{GUIDE_2_META.subtitle}</p>

            <GuideStepSequence steps={GUIDE_2_STEPS} />

            <GuideMobileToc items={GUIDE_2_TOC_ITEMS} />
          </div>
        </header>

        <div className="guide-body-band">
          <div className="container guide-layout">
            <article className="guide-prose" data-guide-article-body>
              <div className="guide-intro">
                <p>
                  You open the former paralegal&rsquo;s task list. One provider
                  confirmed receipt of a request 18 days ago. A teammate
                  accepted the follow-up and can show you tomorrow&rsquo;s
                  reminder. A file updated yesterday says only &ldquo;call
                  Friday.&rdquo; You can&rsquo;t tell who expects the call or
                  what happens if it&rsquo;s missed.
                </p>
                <p>
                  <strong>Open the Friday file first.</strong> Flag the timing
                  question to the supervising attorney now while you look for
                  the original message. Keep the older request with the teammate
                  who can show you the receipt and tomorrow&rsquo;s reminder.
                </p>
              </div>

              {/* Section 1 */}
              <section
                id="find-the-promises"
                className="guide-section"
                data-guide-section="find-the-promises"
              >
                <h2>1. Find the promises before dividing the work</h2>
                <p>
                  Start with the full list of open matters. Compare it with the
                  team calendar and outstanding tasks. Look closely at a date
                  that appears on only one list, or a file with no open task at
                  all.
                </p>
                <p>
                  If the paralegal is still available, ask, &ldquo;Who&rsquo;s
                  expecting to hear from you this week, and where would I find
                  that promise?&rdquo; If they&rsquo;ve already left, start with
                  the person who covered their last absence.
                </p>
                <p>
                  Check for commitments that haven&rsquo;t reached the case
                  system. The{" "}
                  <a
                    href="https://assets.osbplf.org/forms/practice_forms/checklist-for-departing-staff.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Oregon State Bar Professional Liability Fund&rsquo;s staff
                    departure checklist
                  </a>{" "}
                  covers work email and voicemail. Ask the person authorized to
                  review the paralegal&rsquo;s work inbox and voicemail to flag
                  any unanswered promises. If provider notices go only to that
                  paralegal, have your administrator arrange access for the
                  replacement and verify where the next notice will arrive.
                </p>
                <p>
                  Bring urgent client issues and fixed, conflicting or uncertain
                  deadlines to the supervising attorney immediately. Suppose the
                  file lists one response date for a time-limited demand and the
                  calendar shows another. Show the supervising attorney both
                  sources and keep the question open until the decision is
                  recorded. The supervising attorney decides legal questions and
                  what to tell the client. Your team records who will make the
                  call and when.
                </p>
                <p>
                  <a
                    href="https://lawyersmutualnc.com/article/calendar-and-docket-basics/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Lawyers Mutual&rsquo;s calendar guidance
                  </a>{" "}
                  recommends recording dates promptly, double-checking entries
                  and following up. When someone leaves, add one practical
                  check. Ask the person taking over to open their own task list
                  and show you where the reminder appears.
                </p>
                <p>
                  Once those issues are covered, sort the remaining work by what
                  the next person can verify.
                </p>
                <ul className="guide-list">
                  <li>
                    <strong>Reconstruct an action.</strong> Find the dated
                    request, recipient and any receipt. A sent copy shows an
                    attempt. If you can&rsquo;t verify when the request went
                    out, leave the start of the wait unknown. Check with the
                    provider before resending.
                  </li>
                  <li>
                    <strong>Find coverage.</strong> Name someone to cover each
                    check that&rsquo;s due. You stay responsible for coverage
                    until the next person accepts the task and can show you the
                    reminder.
                  </li>
                  <li>
                    <strong>Leave a working assignment alone.</strong> When a
                    teammate has accepted the work and can show the next check,
                    keep that check. A staffing change alone is a poor reason
                    for another provider call.
                  </li>
                </ul>
              </section>

              {/* Section 2 */}
              <section
                id="handoff-checklist"
                className="guide-section"
                data-guide-section="handoff-checklist"
              >
                <h2>2. Use this checklist for each open item</h2>
                <p>
                  Bring the people taking over the work to a short coverage
                  meeting. Start with five files that concern you, then work
                  through the remaining caseload. Five is a starting point. It
                  cannot tell you how often the team misses a handoff.
                </p>
                <p>
                  <strong>
                    Copy the checklist into your case system once for each open
                    item.
                  </strong>{" "}
                  If a file has a client call and a records request, give each
                  its own entry.
                </p>

                <div className="guide-print-unit" data-print-unit="checklist">
                  <header className="guide-print-unit-header">
                    <p className="guide-print-unit-kicker">
                      Catena · Pre-Litigation Guide · File Handoff Checklist
                    </p>
                    <p className="guide-print-unit-title">
                      How to hand off personal injury files when a paralegal
                      leaves
                    </p>
                    <p className="guide-print-unit-sub">
                      Copy once per open item in your case system. Operational
                      checklist, not legal advice.
                    </p>
                  </header>

                  <div className="guide-tool-bar no-print">
                    <span className="guide-tool-meta">
                      Per-item handoff checklist · 8 fields
                    </span>
                    <div className="guide-tool-actions">
                      <CopyTemplateButton
                        templateKey="handoffChecklist"
                        templateText={GUIDE_2_COPY_TEMPLATES.handoffChecklist}
                        label="Copy checklist"
                      />
                      <PrintGuideButton
                        label="Print checklist"
                        scope="checklist"
                      />
                    </div>
                  </div>

                  <div className="guide-table-wrap has-toolbar is-stacked">
                    <table className="guide-table guide-table--stacked">
                      <thead>
                        <tr>
                          <th scope="col">Handoff field</th>
                          <th scope="col">Entry</th>
                        </tr>
                      </thead>
                      <tbody>
                        {HANDOFF_CHECKLIST_ROWS.map((row) => (
                          <tr key={row.field}>
                            <td>{row.field}</td>
                            <td data-label="Entry">
                              <span className="guide-entry-blank">
                                {row.entry}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <p className="guide-print-unit-footer">
                    Catena ·
                    catenaos.com/guides/personal-injury-file-handoff-checklist
                  </p>
                </div>

                <p>
                  Ask the person taking over to point to the evidence and the
                  reminder. If they can show only their name on the matter, you
                  still have a question to settle before the meeting ends.
                </p>
              </section>

              {/* Section 3 */}
              <section
                id="five-files-example"
                className="guide-section"
                data-guide-section="five-files-example"
              >
                <h2>3. Five files on the same morning</h2>
                <div className="guide-callout is-sim">
                  <p>
                    <em>
                      Simulated exercise. The team meets Thursday, October 14,
                      2027. Tomorrow is Friday, October 15. Lee is a case
                      assistant and Jo is a paralegal. The former
                      paralegal&rsquo;s last day was yesterday. All names,
                      files, dates and actions are fictional.
                    </em>
                  </p>
                </div>

                <GuideFiveFileTimeline />

                <div className="guide-table-wrap is-stacked">
                  <table className="guide-table guide-table--stacked guide-table--compact-first">
                    <thead>
                      <tr>
                        <th scope="col">File</th>
                        <th scope="col">What the manager finds</th>
                        <th scope="col">What happens next</th>
                      </tr>
                    </thead>
                    <tbody>
                      {FIVE_FILES_MORNING_ROWS.map((row) => (
                        <tr key={row.file}>
                          <td data-mobile-prefix="File ">{row.file}</td>
                          <td data-label="What the manager finds">
                            {row.findings}
                          </td>
                          <td data-label="What happens next">{row.nextStep}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p>
                  <strong>File D is the handoff that looked finished.</strong>{" "}
                  The reassignment report showed the new owner. The only
                  reminder still went to the person who left. A useful question
                  for the meeting is &ldquo;Show me where that task will appear
                  when you start work.&rdquo;
                </p>
                <p>
                  Once a file reaches demand preparation, the next question is
                  whether the documents support the draft. Use the{" "}
                  <Link href="/guides/personal-injury-demand-letter-checklist">
                    five-file demand readiness audit
                  </Link>{" "}
                  for that check.
                </p>
              </section>

              {/* Section 4 */}
              <section
                id="attorney-update"
                className="guide-section"
                data-guide-section="attorney-update"
              >
                <h2>4. Tell the supervising attorney what remains open</h2>
                <p>
                  Here is the manager&rsquo;s update after the first pass,
                  before Jo accepts File D.
                </p>

                <div className="guide-tool-bar no-print">
                  <span className="guide-tool-meta">
                    Supervising attorney update · 4 lines
                  </span>
                  <div className="guide-tool-actions">
                    <CopyTemplateButton
                      templateKey="attorneyUpdate"
                      templateText={GUIDE_2_COPY_TEMPLATES.attorneyUpdate}
                      label="Copy update format"
                    />
                  </div>
                </div>

                <div className="guide-quote-card has-toolbar">
                  <ul className="guide-update-list">
                    {ATTORNEY_UPDATE_LINES.map((item) => (
                      <li key={item.label}>
                        <strong>{item.label}</strong> · {item.body}
                      </li>
                    ))}
                  </ul>
                </div>

                <p>
                  At your next coverage meeting, count the open items nobody has
                  accepted, the histories you had to reconstruct and the checks
                  that came due without a recorded result. Keep missing entries
                  separate from actions you can confirm someone missed.
                </p>
                <p>
                  Start with one item that came back to you. Ask the person who
                  took it over to open their task list. Can they show you the
                  source, the next action and the day it will come due?
                </p>
              </section>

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
              <GuideToc items={GUIDE_2_TOC_ITEMS} />
              <hr className="guide-toc-divider" />
              <div className="guide-toc-actions">
                <CopyTemplateButton
                  templateKey="handoffChecklist"
                  templateText={GUIDE_2_COPY_TEMPLATES.handoffChecklist}
                  label="Copy checklist"
                />
                <CopyTemplateButton
                  templateKey="attorneyUpdate"
                  templateText={GUIDE_2_COPY_TEMPLATES.attorneyUpdate}
                  label="Copy update format"
                />
                <PrintGuideButton label="Print guide" />
                <Link
                  href="/guides"
                  className="guide-back-link"
                  style={{ marginBottom: 0, marginTop: "0.35rem" }}
                >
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
