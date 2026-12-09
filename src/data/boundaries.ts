export const BOUNDARIES = {
  aiOperatingTruth:
    "Catena is an AI-native operating company. Specialized AI agents, internal operators, and encrypted dynamic client capture execute your pre-lit work inside a verified evidence spine.",
  clientContactRule: {
    headline: "No one from Catena ever calls your clients.",
    description:
      "Routine check-ins go out as generic, firm-branded text links containing no medical or provider details. Those links open an encrypted dynamic form for structured treatment tracking, while any free-text question stops automation and routes directly to your firm's staff.",
    smsPrompt:
      "Mercer & Thorne: We sent a quick check-in for your file. Open your secure link: portal.mercerthorne.com/c/9k2p",
    formUrl: "portal.mercerthorne.com/c/9k2p · Encrypted Form",
    formFields: [
      { label: "Treating provider", value: "Aldervale Physical Therapy" },
      { label: "Dates attended this week", value: "Oct 1, Oct 3" },
      { label: "Next scheduled appointment", value: "Oct 12" },
    ],
    freeTextEscalation:
      "My doctor mentioned epidural injections. Should I agree to them or wait?",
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
      source: "Peachtree Orthopedics",
      tone: "alert" as const,
      lead: "Bare $4,200.00 balance summary rejected.",
      detail:
        "Automated audit flagged missing CPT lines on Sample Matter #2048 and secured an itemized CMS-1500.",
    },
    {
      timestamp: "09:02 AM",
      source: "Firm CMS Sync",
      tone: "verified" as const,
      lead: "11 verified PT visits logged directly.",
      detail:
        "Matched SOAP attendance dates wrote to Sample Matter #2048, isolating one unverified July 19 visit ($220.00).",
    },
    {
      timestamp: "10:19 AM",
      source: "Firm-Owned Client Replies",
      tone: "alert" as const,
      lead: "Free-text surgery question paused automation.",
      detail:
        "No automated reply was sent. Routed directly to Maya Torres for a personal call from your office.",
    },
    {
      timestamp: "11:45 AM",
      source: "Atlanta Spine Imaging",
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
        "Clear line-item invoicing, pass-through retrieval fees billed at cost, and strict human attorney authority over legal judgment.",
    },
  ],
} as const;
