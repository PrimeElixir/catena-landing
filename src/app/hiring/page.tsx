import type { Metadata } from "next";
import Link from "next/link";
import { HiringFiveFilesBoard } from "@/components/HiringFiveFilesBoard";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";
import { COMMERCIAL } from "@/data/commercial";
import { HIRING_FIVE_FILES } from "@/data/sample-matters";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/hiring",
  title: "Keep Five Files Moving While You Hire",
  description:
    "Keep five active or backlogged pre-suit matters moving while you recruit and onboard a pre-litigation paralegal. Fixed fee per matter, billed by milestone, with no automatic renewal.",
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: "/" },
  { name: "Hiring a Paralegal?", path: "/hiring" },
]);

const HIRING_DELIVERY_STAGES = [
  {
    step: "Stage 1",
    title: "Admission and Baseline Inventory",
    timing: "7\u201310 days after matter admission",
    body: COMMERCIAL.inventoryCommitment.primary,
    note: COMMERCIAL.inventoryCommitment.boundary,
    isFinal: false,
  },
  {
    step: "Stage 2",
    title: "First Verified Collection and Resolution Cycle",
    timing: "Active follow-through",
    body: "Verified itemized bills (CMS-1500 / UB-04) and clinical records reconciled against treatment visits, with firm decisions resolved through Morning Glance.",
    note: "Billed on verified records returned and resolved items.",
    isFinal: false,
  },
  {
    step: "Stage 3",
    title: "Accepted Handover and Attorney-Ready Demand Package",
    timing: "Verified completion",
    body: "Complete draft demand letter ready for attorney review in the firm's format (with page-cited chronology, reconciled specials and bill-to-visit audit, exhibits index, and explicit gaps list), or a clean reconciled packet for firms using their own drafting tool.",
    note: "The final milestone is earned only when your firm accepts handover.",
    isFinal: true,
  },
] as const;

const HIRING_FAQS = [
  {
    question: "What if we fill the position in two weeks?",
    defaultOpen: true,
    paragraphs: [
      "Catena can keep working on the five matters while your new hire gets up to speed. Your team can review progress and open items without taking on all five files at once.",
    ],
  },
  {
    question: "How quickly can you start?",
    defaultOpen: false,
    paragraphs: [
      "We'll discuss your hiring timeline and agree on a start window in writing. Before live work begins, both parties sign the service agreement, HIPAA business associate agreement, and Firm Policy Card, and Catena completes its production and compliance checks.",
      `${COMMERCIAL.inventoryCommitment.primary} ${COMMERCIAL.inventoryCommitment.boundary}`,
    ],
  },
  {
    question: "Which matters should we bring to the conversation?",
    defaultOpen: false,
    paragraphs: [
      "Think of five eligible pre-suit cases where provider follow-up, missing bills, a staffing change, or demand preparation could use attention. We can discuss fit without client names or documents.",
    ],
  },
  {
    question: "What will our current staff still need to do?",
    defaultOpen: false,
    paragraphs: [
      "Your team shares the agreed records, sets the rules for check-ins and provider expenses, and handles client calls, questions, and escalations. Your attorneys make the legal decisions and approve the demand.",
    ],
  },
  {
    question: "Can we take a matter back early?",
    defaultOpen: false,
    paragraphs: [
      "Yes. If you expect to bring a file back in-house early, we return the work completed, list open items, end our access, and apply our published cancellation terms.",
    ],
    linkHref: "/founding-firms#pricing",
    linkLabel: "See five-matter pricing and terms",
  },
] as const;

export default function HiringPage() {
  const b = COMMERCIAL.scopeBounds;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <RouteTelemetry route="hiring" />
      <main id="main-content" tabIndex={-1}>
        {/* BAND 1: HIRING DECISION HERO */}
        <section
          className="hero-section subpage-hero hiring-hero"
          data-site-section="hiring-hero"
        >
          <div className="container">
            <div className="hiring-hero-inner">
              <p className="hero-category">
                For PI firms hiring a pre-litigation paralegal
              </p>
              <h1>Keep five files moving while you hire.</h1>
              <p className="hero-subcopy">
                Choose five active or backlogged matters. Catena checks in on
                treatment, follows up with providers, reconciles medical bills,
                and prepares a draft demand for your attorney to review.
              </p>
              <p className="hiring-hero-continuation">
                When your new paralegal starts, Catena can keep working on those
                files while they get up to speed.
              </p>

              <div className="hero-cta-row">
                <TrackedLink
                  href="/conversation?intent=five-matters"
                  className="btn-primary"
                  ctaName="hiring_hero_five_matters"
                  eventName="walkthrough_cta_clicked"
                >
                  Discuss five candidate matters
                </TrackedLink>
                <a href="#five-files" className="text-link">
                  See the five files in progress ↓
                </a>
              </div>

              <div className="hiring-hero-meta">
                <p className="hero-reassurance">
                  15 minutes. No client names or files needed.
                </p>
                <p className="hiring-hero-pricing-line">
                  <span>
                    Fixed fee per matter · Billed by milestone ·{" "}
                    {b.renewalPolicy}
                  </span>
                  <Link href="/founding-firms#pricing" className="text-link">
                    See five-matter pricing and terms
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* BAND 2: INTERACTIVE FIVE-FILE BOARD + INLINE #2104 NEW-HIRE VIEW */}
        <section
          className="band-paper-alt hiring-board-band"
          id="five-files"
          data-site-section="hiring-five-files"
        >
          <div className="container">
            <div className="subpage-band-head">
              <p className="hiring-section-caption">
                {HIRING_FIVE_FILES.caption}
              </p>
              <h2>Five files in progress. Two decisions for your team.</h2>
              <p>
                Here&apos;s what Catena found, what we&apos;re following up on,
                and where we need your team&apos;s input.
              </p>
            </div>

            <HiringFiveFilesBoard />
          </div>
        </section>

        {/* BAND 3: OWNERSHIP IN THREE SHORT BLOCKS */}
        <section className="band-paper" data-site-section="hiring-ownership">
          <div className="container">
            <div className="subpage-band-head">
              <h2>Who handles what while you hire?</h2>
            </div>

            <div className="ownership-grid-3-light">
              <article className="ownership-card-light is-catena">
                <span className="ownership-card-eyebrow">Catena carries</span>
                <h3>Catena handles the follow-up</h3>
                <p>
                  We send firm-approved treatment check-ins by text or email,
                  follow up on missing records, match itemized bills to visits,
                  and prepare a draft demand in your firm&apos;s format.
                </p>
              </article>

              <article className="ownership-card-light is-firm">
                <span className="ownership-card-eyebrow">Your firm keeps</span>
                <h3>Your firm keeps the decisions</h3>
                <p>
                  Your staff handles client calls and written questions in your
                  existing workflow. Catena never calls your clients. Your
                  attorneys set the demand amount, make final edits, and decide
                  when to send.
                </p>
              </article>

              <article className="ownership-card-light is-firm">
                <span className="ownership-card-eyebrow">
                  New-hire continuity
                </span>
                <h3>Your new hire sees where things stand</h3>
                <p>
                  Your new paralegal can see the work completed, outstanding
                  requests, and next steps in your firm&apos;s folder structure.
                  Catena can continue working on those five matters as your new
                  hire settles in.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* BAND 4: DELIVERY STAGES & LINK TO FOUNDING PRICING */}
        <section
          className="band-paper-alt"
          id="pricing"
          data-site-section="hiring-delivery-stages"
        >
          <div className="container">
            <div className="subpage-band-head">
              <h2>Five matters. Fixed fee per matter.</h2>
              <p>
                Published in full on the Founding Program page. You pay as
                Catena delivers each stage, with no automatic renewal.
              </p>
            </div>

            <div className="milestone-grid-3">
              {HIRING_DELIVERY_STAGES.map((stage) => (
                <article
                  key={stage.step}
                  className={`milestone-card ${stage.isFinal ? "is-final" : ""}`}
                >
                  <div className="milestone-top">
                    <span className="milestone-share">{stage.step}</span>
                    <span className="milestone-amount">{stage.timing}</span>
                  </div>
                  <h3>{stage.title}</h3>
                  <p className="milestone-body">{stage.body}</p>
                  <p className="milestone-rule">{stage.note}</p>
                </article>
              ))}
            </div>

            <div className="hiring-terms-panel">
              <dl className="hiring-terms-grid">
                <div className="hiring-term-item">
                  <dt>Standard scope</dt>
                  <dd>
                    Covers one claimant and one incident per eligible tort-state
                    pre-suit bodily injury matter, up to five providers, 1,500
                    relevant pages, and six months.
                  </dd>
                </div>
                <div className="hiring-term-item">
                  <dt>Additional costs</dt>
                  <dd>
                    Additional providers are billed with firm notice. Provider
                    retrieval and copy fees pass through at cost.
                  </dd>
                </div>
                <div className="hiring-term-item">
                  <dt>At six months</dt>
                  <dd>
                    If treatment continues or records are still outstanding,
                    your firm can accept a verified handover showing completed
                    work and open items, or elect to continue month to month.
                    The final milestone is earned only when your firm accepts
                    handover.
                  </dd>
                </div>
              </dl>

              <div className="hiring-terms-foot">
                <Link href="/founding-firms#pricing" className="text-link">
                  See five-matter pricing and terms →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* BAND 5: HIRING-SPECIFIC FAQS */}
        <section
          className="band-paper"
          id="hiring-faq"
          data-site-section="hiring-faq"
        >
          <div className="container faq-layout">
            <div className="faq-intro">
              <h2>Questions hiring firms ask.</h2>
              <p>
                Straight answers on timing, staff responsibilities, and how the
                five-matter engagement fits your hiring schedule.
              </p>
            </div>

            <div className="faq-list">
              {HIRING_FAQS.map((item) => (
                <details key={item.question} open={item.defaultOpen}>
                  <summary>{item.question}</summary>
                  <div className="hiring-faq-body">
                    {item.paragraphs.map((text) => (
                      <p key={text}>{text}</p>
                    ))}
                    {"linkHref" in item && (
                      <p>
                        <Link href={item.linkHref} className="text-link">
                          {item.linkLabel} →
                        </Link>
                      </p>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* BAND 6: HIRING-SPECIFIC CLOSING CTA */}
        <section className="band-obsidian" data-site-section="hiring-closing">
          <div className="container">
            <div className="subpage-band-head is-dark">
              <h2>Which five files would you like help with while you hire?</h2>
              <p>
                In 15 minutes, we&apos;ll review fit, timing, and what your team
                would still handle. No client names or documents needed.
              </p>
            </div>

            <div className="subpage-dark-cta-row">
              <TrackedLink
                href="/conversation?intent=five-matters"
                className="btn-primary"
                ctaName="hiring_bottom_five_matters"
                eventName="walkthrough_cta_clicked"
              >
                Discuss five candidate matters →
              </TrackedLink>
              <TrackedLink
                href="/records-to-demand"
                className="text-link-on-dark"
                ctaName="hiring_bottom_demand"
                eventName="brief_inspection_clicked"
              >
                Inspect a simulated demand package
              </TrackedLink>
              <Link href="/founding-firms#pricing" className="text-link-on-dark">
                See five-matter pricing and terms
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
