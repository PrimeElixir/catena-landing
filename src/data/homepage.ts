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
      "A free-text question triggers a reply that Mercer & Thorne will call, pauses check-ins, and routes a call brief to Maya Torres.",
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
}

/**
 * Single source of truth for both Band 5 visible <details> FAQs
 * and the homepage JSON-LD FAQPage schema (7/7 verbatim match).
 */
export const HOMEPAGE_FAQS: readonly HomepageFaqItem[] = [
  {
    question: "What does my team still do?",
    answer:
      "Client conversations, case system ownership, free-text client escalations, prepayment approvals above your firm threshold, lien resolution, and final attorney sign-off stay with your firm.",
    defaultOpen: true,
  },
  {
    question: "Does anyone from Catena ever call our clients?",
    answer:
      "No. Nobody from Catena ever calls your clients. Firm-configured zero-PHI SMS or email check-ins link to an encrypted structured form. Free-text replies route straight to firm staff, and at your agreed missed-response threshold, Catena prepares a concise call brief so your office makes the call.",
  },
  {
    question: "Do we have to change our CMS, paralegals, or retrieval vendor?",
    answer:
      "No. Keep your CMS, paralegals, and optionally your retrieval vendor. Before admission, we agree how your firm shares files, gets updates, and receives portable returns alongside Clio, Filevine, Litify, SmartAdvocate, CASEpeer, Neos, or shared folders, and direct connectors are scoped with founding firms before go-live. Catena handles retrieval directly by default or runs alongside your vendor in optional Firm-Vendor Mode, and you can also keep your own drafting tool.",
  },
  {
    question: "What happens if a case manager or paralegal leaves our firm?",
    answer:
      "The record stays attached to the matter and returns in your firm's folder structure, so a handoff starts from a current file.",
  },
  {
    question: "How does Catena prevent unverified numbers from reaching a demand?",
    answer:
      "Follow-ups reject bare one-line balance summaries, reconcile CMS-1500 and UB-04 billing lines against signed clinical notes, strip non-clinical administrative fees, and hold out unverified visits until signed clinical records arrive.",
  },
  {
    question: "What security, privacy, and bar governance gates apply before live work?",
    answer:
      "Before live work, both sides sign the MSA, HIPAA BAA, and Firm Policy Card and agree a start window in writing. Catena enforces per-firm tenant isolation, excludes client files from public AI model training, and aligns operations with ABA Formal Op. 512 and Texas Op. 706 while reserving all legal judgment to licensed attorneys.",
  },
  {
    question: "How does the five-matter Founding Program work?",
    answer:
      "Founding firms start with five tort-state pre-suit matters (backlogged, stalled, or active) under fixed per-matter founding terms, billed 30/30/40 on earned delivery milestones with no automatic renewal, no charge for Catena-caused rework, and provider copy fees passed through at cost. Case Assessment can be included upstream; full Cohort 1 pricing and scope details are on the Founding Program page.",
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
          "Managed pre-litigation operations for plaintiff injury firms. AI that works under your firm's rules, supervised by Catena operators, carries intake, treatment tracking, medical record retrieval, itemized bill verification, and attorney-ready demand preparation alongside the case system you already use.",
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
