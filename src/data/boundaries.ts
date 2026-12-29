export const BOUNDARIES = {
  aiOperatingTruth:
    "Catena is an AI-native operating company. Specialized AI agents, internal operators, and encrypted dynamic client capture execute your pre-lit work inside a verified evidence spine.",
  clientContactRule: {
    headline: "No one from Catena ever calls your clients.",
    description:
      "Firm-configured factual SMS or email check-ins include no medical or provider details and link to an encrypted dynamic form for structured treatment updates. Check-ins pause immediately when a client asks a question, and your staff get a call brief. If a client goes quiet, reminders continue until the limits in your Firm Policy Card, which set the number of missed check-ins and the days of silence. Then your staff get a call brief.",
    smsPrompt:
      "We sent a quick check-in for your file. Open your secure link: portal.mercerthorne.com/c/9k2p",
    formUrl: "portal.mercerthorne.com/c/9k2p",
    formFields: [
      { label: "Treating provider", value: "Briarwood Physical Therapy" },
      { label: "Dates attended recently", value: "Jun 24, Jul 1" },
      { label: "Next scheduled appointment", value: "Jul 8" },
    ],
    freeTextEscalation: "Can I switch chiropractors before my MRI?",
    workedExample: [
      {
        id: "routine",
        stepLabel: "1. Zero-PHI check-in",
        stageTitle: "Previously authorized routine action (Simulated)",
        detail:
          "Under your Firm Policy Card, Catena sends a firm-configured zero-PHI SMS/email linking to the encrypted structured form. Attendance updates log to Sample Matter #2048 without anyone from Catena calling your client.",
      },
      {
        id: "form",
        stepLabel: "2. Encrypted form",
        stageTitle: "Structured treatment capture (Simulated)",
        detail:
          "Clinical provider names and visit dates stay strictly inside the encrypted web form rather than the SMS thread.",
      },
      {
        id: "escalation",
        stepLabel: "3. Escalation & call brief",
        stageTitle: "Earlier escalation and missed-response call brief (Simulated)",
        detail:
          "A written client question pauses check-ins immediately and routes a call brief to Maya Torres (Firm Paralegal). If a client goes quiet, reminders continue until the Firm Policy Card limits for missed check-ins and days of silence are reached, then staff receive a call brief.",
      },
      {
        id: "direction",
        stepLabel: "4. Firm direction",
        stageTitle: "Firm's recorded direction and Catena's next action (Simulated)",
        detail:
          "Maya places the personal client call and records direction in the operating record: resume factual check-ins after the orthopedic review while keeping all clinical questions with staff. Catena resumes only the authorized factual cadence.",
      },
    ],
  },
  threeColumnBoundaries: [
    {
      title: "Routine execution runs automatically",
      lead: "Retrieval and verification move every day.",
      body: "Provider record requests, portal status checks, itemized bill audits against clinical visits, and structured treatment check-ins execute behind the scenes.",
    },
    {
      title: "Judgment calls land in your Morning Glance",
      lead: "Your office answers edge cases once.",
      body: "When a high chart prepay fee or new treatment note appears near cutoff, Catena pauses that step and surfaces the exact decision once so your firm can set the precedent.",
    },
    {
      title: "Legal judgment and client relationships stay yours",
      lead: "Every client conversation stays inside your firm.",
      body: "Accepting or declining cases, demand valuation, insurer negotiation, legal advice, and every live client phone call remain exclusively with your attorneys and paralegals.",
    },
  ],
  operatingEvents: [
    {
      timestamp: "08:14 AM",
      source: "Alder Creek Orthopedics",
      tone: "alert" as const,
      lead: "Bare $4,200.00 balance summary #BS-401 rejected.",
      detail:
        "Automated audit flagged missing CPT lines on Sample Matter #2048 and pursued the 14-line itemized billing extract.",
    },
    {
      timestamp: "09:02 AM",
      source: "Sample Matter #2048 Operating Record",
      tone: "verified" as const,
      lead: "11 verified PT visits logged cleanly.",
      detail:
        "Matched Briarwood PT SOAP attendance dates logged to Sample Matter #2048, isolating the 07/19 visit ($220.00) missing a signed note.",
    },
    {
      timestamp: "10:19 AM",
      source: "Firm-Owned Client Replies",
      tone: "alert" as const,
      lead: "Written client question paused check-ins immediately.",
      detail:
        "Catena prepared a call brief and routed directly to Maya Torres so your staff places the personal call.",
    },
    {
      timestamp: "11:45 AM",
      source: "Clearview Spine Imaging",
      tone: "verified" as const,
      lead: "05/03 lumbar MRI bill reconciled.",
      detail:
        "Matched facility and radiologist read ($1,840.00) against the April 12 orthopedic referral order.",
    },
  ],
  securityAndBarEthics: [
    {
      label: "HIPAA-aligned handling and BAA",
      detail:
        "Designed for plaintiff medical records and billing workflows, with Business Associate Agreement support on firm engagements.",
    },
    {
      label: "Strict tenant isolation",
      detail:
        "Each law firm's matters, clinical documents, and operating rules remain strictly separated per tenant.",
    },
    {
      label: "No public model training",
      detail:
        "Firm records, client details, and work product are never used to train public AI models.",
    },
    {
      label: "ABA Formal Op. 512 and Texas Op. 706 hygiene",
      detail:
        "Fixed per-matter pricing with no share of legal fees, clear line-item invoicing, pass-through retrieval fees billed at cost, and strict human attorney authority over legal judgment.",
    },
  ],
} as const;
