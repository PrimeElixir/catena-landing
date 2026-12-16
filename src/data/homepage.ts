export const CANONICAL_ZERO_PHI_SMS = {
  bodyPrefix: "We sent a quick check-in for your file. Open your secure link:",
  linkText: "portal.mercerthorne.com/c/9k2p",
  fullText:
    "We sent a quick check-in for your file. Open your secure link: portal.mercerthorne.com/c/9k2p",
} as const;

export const CLIENT_CHECKIN_STEPS = [
  {
    id: "routine" as const,
    title: "1. Zero-PHI check-in",
    description:
      "Firm-branded SMS links to portal.mercerthorne.com/c/9k2p with zero treatment or clinical details in the text.",
    firmCaption: "At your firm: Zero clinical details in SMS · 0 Catena calls.",
  },
  {
    id: "form" as const,
    title: "2. Secure form",
    description:
      "Client logs provider, recent visit dates (Jun 24, Jul 1), and next appointment inside a secure web form.",
    firmCaption:
      "At your firm: Visit dates logged on Matter #2048 for record follow-ups.",
  },
  {
    id: "escalation" as const,
    title: "3. Escalation & call brief",
    description:
      "A written client question triggers a reply that Mercer & Thorne will call, pauses check-ins, and routes a call brief to Maya Torres.",
    firmCaption:
      "At your firm: Check-ins paused · Call brief routed to Maya Torres, Paralegal.",
  },
  {
    id: "direction" as const,
    title: "4. Firm places the call",
    description:
      "The client receives an incoming call from Mercer & Thorne Injury Law, not Catena, and firm staff direct when check-ins resume.",
    firmCaption:
      "Firm desk log: Maya Torres placed the call · Check-ins resume on firm direction · Catena calls: 0.",
  },
] as const;

export interface HomepageFaqItem {
  question: string;
  answer: string;
  defaultOpen?: boolean;
  link?: {
    href: string;
    label: string;
  };
}

/**
 * Single source of truth for both Band 5 visible <details> FAQs
 * and the homepage JSON-LD FAQPage schema (11/11 verbatim match).
 */
export const HOMEPAGE_FAQS: readonly HomepageFaqItem[] = [
  {
    question: "What stays with my team?",
    answer:
      "Your firm keeps client relationships, phone calls, case system ownership, written client escalations, prepayment approvals above your threshold, lien resolution, and final attorney judgment and sign-off.",
    defaultOpen: true,
  },
  {
    question: "Does anyone from Catena ever call our clients?",
    answer:
      "No. No one from Catena ever calls your clients. Firm-approved written check-ins by SMS or email contain zero clinical details and link to a secure web form to confirm recent visits. A client question goes to your staff straight away. If a client goes quiet, we keep sending reminders until the limits in your Firm Policy Card, then send your team a call brief.",
  },
  {
    question: "Will we need to change our existing systems or workflow?",
    answer:
      "No. Keep your case management system and your paralegals. Decisions arrive through the tools your team already uses, such as email, with supporting evidence attached, so there is no extra dashboard to monitor. Before admission, we agree how your firm shares files, receives updates, and gets portable returns alongside Clio, Filevine, Litify, SmartAdvocate, CASEpeer, Neos, or shared folders. Direct connectors are scoped with founding firms before go-live, and you can also keep your own drafting tool.",
    link: {
      href: "/coexistence",
      label: "See how Catena fits into your existing workflow",
    },
  },
  {
    question:
      "What if a clinic is outside the retrieval network or sends only part of the file?",
    answer:
      "We confirm how the clinic accepts requests, submit what you authorize and follow up. We track missing records and bills separately and bring you any decision that needs your authority.",
  },
  {
    question: "When will the demand be ready?",
    answer:
      "Timing depends on treatment, provider responses and your attorney's instructions. An interim draft covers verified material through counsel's cutoff and lists open items.",
  },
  {
    question: "What happens when the work ends?",
    answer:
      "At accepted handover or cancellation, we return the work, list open items and end our access. Demand follow-up, offer and closing support are arranged separately. Ask us about timing.",
  },
  {
    question: "What happens if a case manager or paralegal leaves our firm?",
    answer:
      "The operating record stays attached to the matter and returns in your firm's folder structure, so a replacement or colleague can pick up from a current file without rebuilding what has been requested or collected.",
  },
  {
    question: "How does Catena prevent unverified numbers from reaching a demand?",
    answer:
      "Catena follows up on bare balance summaries until itemized CMS-1500 or UB-04 billing arrives, reconciles every charge against signed treatment notes, removes non-clinical administrative fees, and holds out unsupported visits until signed records confirm them.",
  },
  {
    question:
      "How does Catena protect client information and preserve attorney oversight?",
    answer:
      "Before live work begins, both sides sign the MSA, HIPAA BAA, and Firm Policy Card and agree on a start window in writing. Client records stay isolated per firm, are never used to train public AI models, and follow ABA Formal Op. 512 and Texas Op. 706 boundaries with all legal judgment reserved for licensed attorneys.",
    link: {
      href: "/security",
      label: "Security & Governance",
    },
  },
  {
    question: "How does the five-matter Founding Program work?",
    answer:
      "Choose five active tort-state pre-suit matters to evaluate Catena under a fixed base fee per matter, billed across fixed delivery milestones with no automatic renewal, zero charge for Catena-caused rework, and provider copy fees passed through at cost. Case Assessment is available upstream as an add-on.",
    link: {
      href: "/founding-firms#pricing",
      label: "See five-matter pricing and terms",
    },
  },
  {
    question: "What happens during the first conversation?",
    answer:
      "We'll walk through a simulated matter, explore how Catena could work alongside your team and discuss whether the Founding Program makes sense for your firm. No preparation, client information or case files required.",
  },
];

export function buildHomepageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://www.catenaos.com/#organization",
        name: "Prime Elixir LLC d/b/a Catena",
        alternateName: "Catena",
        url: "https://www.catenaos.com",
        email: "brian.mcleod@primeelixirco.com",
      },
      {
        "@type": "Service",
        "@id": "https://www.catenaos.com/#service",
        name: "Catena Pre-Litigation Operations",
        serviceType:
          "Pre-Litigation Operations for Plaintiff Personal Injury Law Firms",
        provider: {
          "@id": "https://www.catenaos.com/#organization",
        },
        url: "https://www.catenaos.com",
        description:
          "Managed pre-litigation operations for plaintiff injury firms. Catena follows up on treatment, tracks down missing records and itemized bills, and prepares a draft demand with citations for your attorney alongside the case system you already use.",
      },
      {
        "@type": "FAQPage",
        mainEntity: HOMEPAGE_FAQS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };
}
