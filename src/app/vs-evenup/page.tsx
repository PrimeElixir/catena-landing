import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";
import { ClientHandoff } from "./ClientHandoff";
import styles from "./comparison.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Catena vs. EvenUp PLAAS | Who Calls Your Clients?" },
  description: "Compare client contact, provider follow-up and demand preparation for personal injury firms.",
  robots: { index: false, follow: false },
};

const plaas = "https://www.evenuplaw.com/products/plaas/";
const phillips = "https://www.evenuplaw.com/guides/should-personal-injury-firms-refer-out-cases/";

const questions = [
  {
    question: "Who contacts clients?",
    catena: "Catena sends firm-approved texts or emails with secure links. Your team handles written questions and makes any calls needed.",
    evenup: <>In <a href={phillips}>EvenUp’s Phillips Law Group example</a>, the PLAAS team makes the welcome call. A firm attorney also calls each client.</>,
  },
  {
    question: "What reaches the attorney?",
    catena: "A draft in your firm’s format with a page-cited chronology, reconciled bills, exhibits and flagged gaps. You can also choose a package for your own drafting tool.",
    evenup: <><a href={plaas}>EvenUp describes</a> a demand package prepared for attorney review.</>,
  },
  {
    question: "How far does the service go?",
    catena: "Your firm sets the demand amount, approves and sends the demand, negotiates and resolves liens.",
    evenup: <><a href={plaas}>PLAAS also lists</a> settlement negotiation support and lien resolution.</>,
  },
];

const responsibilities = [
  {
    title: "Routine work",
    icon: "M4 12l5 5L20 6",
    text: "AI follows up on outstanding requests under your firm’s rules.",
  },
  {
    title: "Exceptions",
    icon: "M4 20v-2a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v2M14 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M18 6v3m0 3v.2",
    text: "Catena operators handle exceptions your firm authorizes them to resolve.",
  },
  {
    title: "Firm decisions",
    icon: "M4 5h16v14H4zM4 6l8 7 8-7",
    text: "When your approval is required, the question and evidence arrive in your inbox. No extra dashboard to monitor.",
  },
];

function Walkthrough({ placement }: { placement: "hero" | "close" }) {
  return (
    <TrackedLink
      href="/conversation?intent=walkthrough"
      ctaName={`vs_evenup_${placement}`}
      className="btn-primary"
    >
      Book a 15-minute walkthrough
    </TrackedLink>
  );
}

export default function VsEvenUpPage() {
  // Counsel review required before release. Keep off the sitemap and paid campaigns.
  if (
    process.env.VERCEL_ENV === "production" &&
    process.env.ENABLE_COUNSEL_DRAFTS !== "true"
  ) {
    notFound();
  }

  return (
    <>
      <RouteTelemetry route="vs-evenup" />
      <main id="main-content" tabIndex={-1} className={styles.page}>
        <section className={styles.hero}>
          <div className="container hero-header-v2">
            <p className="hero-category">Catena vs. EvenUp PLAAS</p>
            <h1>Hand off routine check-ins. <em>Keep the client relationship.</em></h1>
            <p className="hero-sub-v2">
              Catena collects treatment updates by secure form, follows up with providers
              for records and itemized bills, and prepares a cited draft demand. Client
              questions go directly to your team. No one from Catena ever calls your clients.
            </p>
            <div className="hero-cta-row">
              <Walkthrough placement="hero" />
              <a className="text-link" href="#client-handoff">See the client handoff <span aria-hidden="true">↓</span></a>
            </div>
          </div>
        </section>

        <section className={styles.comparison}>
          <div className="container">
            <h2>Who does what on your files?</h2>
            <p className={styles.intro}>
              Both services use AI and follow your firm’s policies to manage personal injury
              pre-litigation through demand preparation.
            </p>
            <table className={styles.table} aria-label="Managed pre-litigation services">
              <thead>
                <tr><th scope="col">Question</th><th scope="col">Catena</th><th scope="col">EvenUp PLAAS</th></tr>
              </thead>
              <tbody>
                {questions.map(({ question, catena, evenup }) => (
                  <tr key={question}>
                    <th scope="row">{question}</th>
                    <td><strong aria-hidden="true">Catena</strong>{catena}</td>
                    <td><strong aria-hidden="true">EvenUp PLAAS</strong>{evenup}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className={styles.note}>
              <span>The call example describes one firm’s arrangement. Confirm who would contact your clients under your agreement.</span>
              <span>Sources checked <time dateTime="2026-12-13">Dec 13, 2026</time></span>
            </div>
          </div>
        </section>

        <section className={`band-obsidian ${styles.demo}`} id="client-handoff" tabIndex={-1}>
          <div className="container">
            <h2>Does your paralegal have to call for every update?</h2>
            <p className={styles.intro}>
              No. Catena sends a text or email in your firm’s name. A secure link opens
              a form that adapts to the client’s answers.
            </p>
            <ClientHandoff />
          </div>
        </section>

        <section className={styles.model}>
          <div className="container">
            <h2>What comes back to your desk?</h2>
            <div className={styles.steps}>
              {responsibilities.map(({ title, icon, text }) => (
                <div key={title}>
                  <h3>
                    <svg aria-hidden="true" width="32" height="32" viewBox="-5 -5 34 34" fill="none"
                      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d={icon} />
                    </svg>
                    {title}
                  </h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.invite}>
          <div className="container">
            <div>
              <h2>Where would your team step in?</h2>
              <p>Already outsourcing? You can bring client conversations back in-house without asking your paralegal to chase every visit date or missing bill.</p>
              <p>In 15 minutes, see a routine update, a question your paralegal receives and the draft your attorney reviews.</p>
            </div>
            <div>
              <Walkthrough placement="close" />
              <p>No files or preparation needed.</p>
              <p>Considering five paid matters?<br />
                <Link className="text-link" href="/founding-firms#pricing">Review Founding Program pricing and terms</Link>
              </p>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
