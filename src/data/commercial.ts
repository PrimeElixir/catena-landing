import { BOOKING_URL, CONTACT_EMAIL } from "@/lib/booking";

export const COMMERCIAL = {
  version: "v5.2",
  contactEmail: CONTACT_EMAIL,
  bookingUrl: BOOKING_URL,
  fixedBaseFee: 1000,
  fixedBaseFeeFormatted: "$1,000",
  foundingBatchCount: 5,
  foundingBatchTotal: 5000,
  foundingBatchTotalFormatted: "$5,000",
  postCohort1Fee: 1250,
  postCohort1FeeFormatted: "$1,250",
  monthlyContinuationFee: "$167",
  reorderLockMonths: 12,
  autoRenewal: false,
  freePilotsPolicy:
    "Paid founding engagement (not a free trial). Cohort 1 locks the $1,000 per-matter reorder rate for 12 months from first live matter admission.",
  contractingParty: "Prime Elixir LLC d/b/a Catena",
  selectionTimingNote:
    "We're selecting founding firms now. We'll discuss timing on your walkthrough and agree on a start window with your firm before you send any live files.",
  firstCallNote:
    "Have five candidate matters in mind. No client names or files are needed for the walkthrough.",
  fileOneHandoffNote:
    "Before admission, we agree with your team on how you'll share the selected matter's authorizations and existing records, where your paralegal will see status and decisions, and where we'll return the completed packet. We walk through those steps with a simulated matter before requesting live files.",
  loiDisclosure:
    "The founding LOI records your firm's intent to participate. Signing creates no payment obligation. It includes confidentiality for non-public information shared during onboarding review.",
  loiReadinessNote:
    "The $1,000 per-matter reorder rate runs for 12 months from first live matter admission. Before any live work begins, both parties sign the MSA, HIPAA BAA, and Firm Policy Card, agree on a start window in writing, and Catena completes production and compliance readiness.",
  loiReadinessSummary:
    "Cohort 1 reorder rate protection runs for 12 months from first live matter admission. Before any live work begins, both parties sign the MSA, HIPAA BAA, and Firm Policy Card, agree on a start window in writing, and Catena completes production and compliance readiness.",
  buyerOffset: {
    standaloneDemandLow: "$500",
    standaloneDemandHigh: "$800",
    incrementalFollowThroughLow: "$200",
    incrementalFollowThroughHigh: "$500",
    summary:
      "For firms already paying $500 to $800 for standalone demand drafting, upgrading to Catena's $1,000 fixed base fee adds complete treatment follow-through, itemized bill reconciliation, and a finished demand package for $200 to $500 incremental per matter.",
  },
  milestones: [
    {
      index: 1,
      share: "30%",
      amount: "$300",
      title: "Admission and Baseline Gap Inventory",
      timing: "Days 7 to 10 after matter admission",
      deliverable:
        "Complete provider verification, identification of vendor completes that are actually bare balance summaries, silent denials, and unverified treatment gaps.",
      rule: "Calendar time alone earns nothing.",
    },
    {
      index: 2,
      share: "30%",
      amount: "$300",
      title: "First Verified Collection and Resolution Cycle",
      timing: "Active follow-through",
      deliverable:
        "Verified itemized bills (CMS-1500 / UB-04) and clinical records reconciled against treatment visits, with firm decisions resolved through Morning Glance.",
      rule: "Measured on verified records returned, not messages sent.",
    },
    {
      index: 3,
      share: "40%",
      amount: "$400",
      title: "Accepted Handover and Attorney-Ready Demand Package",
      timing: "Verified completion",
      deliverable:
        "Complete draft demand letter ready for attorney review in the firm's format (with page-cited chronology, reconciled specials and bill-to-visit audit, exhibits index, and explicit gaps list), or a clean reconciled package for firms using their own drafting tool.",
      rule: "40% held back until your firm accepts handover.",
    },
  ],
  endingAndMonth6Rule: {
    headline: "How matters conclude past Month 6 or upon early cancellation",
    body: "The final 40% ($400) is earned when your firm accepts the handover. Normally that is the attorney-ready demand package. If a matter cannot reach demand by Month 6 because the client is still treating or a provider has not produced records, you choose: take a verified handover of everything completed, with a list of what is outstanding, or keep the matter active month to month at $167 (with the final $400 earned at eventual handover). If you cancel before then, you owe only the milestones already earned.",
  },
  demandPackageDeliverable: {
    includedHeadline: "Included in the $1,000 fixed base fee",
    canonicalSummary:
      "Evidence-Backed Demand Readiness and Attorney-Ready Demand Package: continuous treatment-continuity alerts during care, readiness verification against firm criteria, and a complete draft demand ready for attorney review (page-cited chronology, reconciled specials, exhibits, and explicit gaps list in the firm's format), or a clean reconciled package for firms using their own drafting tool.",
    components: [
      {
        title: "Complete Draft Demand Letter",
        detail:
          "Attorney-ready in the firm's format. Attorney sets the demand figure, edits, and sends.",
      },
      {
        title: "Page-Cited Medical Chronology",
        detail:
          "Every clinical entry and 1-page visual treatment timeline resolves to a verified exhibit and page.",
      },
      {
        title: "Reconciled Specials and Bill-to-Visit Audit",
        detail:
          "CMS-1500 and UB-04 line items reconciled against clinical visits, flagging billed visits missing clinical notes.",
      },
      {
        title: "Exhibits Index and Explicit Gaps List",
        detail:
          "Numbered exhibit tabs paired with every missing record, unpaid subrogation lien, or open cutoff question.",
      },
    ],
    draftingToolAlternative:
      "Prefer to draft in your own system? We deliver the same reconciled evidence packet for your team to use.",
    attorneyStoppingLineHeadline:
      "Where Catena deliberately stops (attorney-owned advocacy)",
    attorneyStoppingLine:
      "All client phone calls, medical/treatment judgment, legal/clinical evaluation, demand figure, edits, sending, negotiation, settlement.",
    attorneyStoppingPoints: [
      {
        title: "No client phone calls",
        detail:
          "No one from Catena ever calls your clients; direct attorney-client communication stays strictly inside your office.",
      },
      {
        title: "Medical, clinical, and legal judgment",
        detail:
          "Treatment decisions, clinical interpretation, coverage opinions, and legal evaluation remain attorney-owned.",
      },
      {
        title: "Demand valuation and settlement authority",
        detail:
          "Your firm sets the demand figure, makes final edits, decides when to send, negotiates, and settles.",
      },
    ],
  },
  scopeBounds: {
    matterType: "Tort-state pre-suit bodily injury",
    claimants: "1 claimant",
    incidents: "1 incident",
    providersIncluded: "Up to 5 providers",
    pagesIncluded: "Up to 1,500 relevant pages",
    durationIncluded: "Up to 6 months",
    renewalPolicy: "No automatic renewal",
    extraProviderAmountFormatted: "$150",
    extraProviderFee: "+$150 per additional provider (with firm notice)",
    continuationFee: "$167 monthly continuation past Month 6 (elective)",
    passThroughFees:
      "Provider retrieval and copy fees passed through at cost on line-item invoices.",
    reworkCost: "$0 for any rework caused by Catena.",
  },
  scopeHighlights: [
    {
      label: "Included per matter",
      value: "Up to 5 providers · Up to 1,500 relevant pages · Up to 6 months",
    },
    {
      label: "Additional providers",
      value: "+$150 each, with firm notice",
    },
    {
      label: "Copy and retrieval fees",
      value: "Passed through at cost",
    },
    {
      label: "Optional continuation after month 6",
      value: "$167 per matter per month",
    },
  ],
  optionalUpstreamIntake: {
    name: "Optional Case Assessment",
    extraFeeFormatted: "+$350",
    perAssessedMatterFormatted: "+$350 per assessed matter",
    summary:
      "Crash reports, coverage checks, draft limitation dates and intake readiness",
    fee: "+$350 per assessed matter",
    note: "Firms may start earlier for an additional $350 per assessed matter. This covers crash reports, coverage checks, draft limitation dates and intake readiness. Claim opening and letters of representation are included either way.",
  },
} as const;
