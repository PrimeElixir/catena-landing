import { BOOKING_URL, CONTACT_EMAIL } from "@/lib/booking";

const FIXED_BASE_FEE = 1000;
const FOUNDING_BATCH_COUNT = 5;
const FOUNDING_BATCH_TOTAL = FIXED_BASE_FEE * FOUNDING_BATCH_COUNT;
const POST_COHORT_1_FEE = 1250;
const EXTRA_PROVIDER_FEE = 150;
const MONTHLY_CONTINUATION_FEE = 167;
const CASE_ASSESSMENT_FEE = 350;
const MILESTONE_1_PCT = 30;
const MILESTONE_2_PCT = 30;
const MILESTONE_3_PCT = 40;
const MILESTONE_1_FEE = Math.round((FIXED_BASE_FEE * MILESTONE_1_PCT) / 100);
const MILESTONE_2_FEE = Math.round((FIXED_BASE_FEE * MILESTONE_2_PCT) / 100);
const MILESTONE_3_FEE = Math.round((FIXED_BASE_FEE * MILESTONE_3_PCT) / 100);

function fmtUsd(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

const FIXED_BASE_FEE_FMT = fmtUsd(FIXED_BASE_FEE);
const FOUNDING_BATCH_TOTAL_FMT = fmtUsd(FOUNDING_BATCH_TOTAL);
const POST_COHORT_1_FEE_FMT = fmtUsd(POST_COHORT_1_FEE);
const EXTRA_PROVIDER_FEE_FMT = fmtUsd(EXTRA_PROVIDER_FEE);
const MONTHLY_CONTINUATION_FEE_FMT = fmtUsd(MONTHLY_CONTINUATION_FEE);
const CASE_ASSESSMENT_FEE_FMT = fmtUsd(CASE_ASSESSMENT_FEE);
const MILESTONE_1_FEE_FMT = fmtUsd(MILESTONE_1_FEE);
const MILESTONE_2_FEE_FMT = fmtUsd(MILESTONE_2_FEE);
const MILESTONE_3_FEE_FMT = fmtUsd(MILESTONE_3_FEE);

const MILESTONE_TWO_RULE = "Time or reminders alone earn nothing.";
const CANCELLATION_RULE =
  "If you cancel early, you owe only earned milestones and preapproved third-party costs already incurred.";

export const COMMERCIAL = {
  version: "v5.3",
  contactEmail: CONTACT_EMAIL,
  bookingUrl: BOOKING_URL,
  fixedBaseFee: FIXED_BASE_FEE,
  fixedBaseFeeFormatted: FIXED_BASE_FEE_FMT,
  foundingBatchCount: FOUNDING_BATCH_COUNT,
  foundingBatchTotal: FOUNDING_BATCH_TOTAL,
  foundingBatchTotalFormatted: FOUNDING_BATCH_TOTAL_FMT,
  postCohort1Fee: POST_COHORT_1_FEE,
  postCohort1FeeFormatted: POST_COHORT_1_FEE_FMT,
  monthlyContinuationFee: MONTHLY_CONTINUATION_FEE_FMT,
  reorderLockMonths: 12,
  autoRenewal: false,
  milestoneTwoRule: MILESTONE_TWO_RULE,
  cancellationRule: CANCELLATION_RULE,
  inventoryCommitment: {
    primary:
      "7\u201310 days after we admit each matter, we deliver a baseline inventory of known providers, records and bills on hand, requests sent, gaps, and pending approvals or responses. Gaps include balance-only statements, silent denials and treatment we could not verify. Each open item has an owner and a next step. We update the inventory as information arrives.",
    boundary:
      "Only the inventory is due by day 10. Treatment, provider responses and your attorney's instructions affect when the demand can be drafted.",
  },
  freePilotsPolicy:
    `Paid founding engagement (not a free trial). Cohort 1 locks the ${FIXED_BASE_FEE_FMT} per-matter reorder rate for 12 months from first live matter admission.`,
  contractingParty: "Prime Elixir LLC d/b/a Catena",
  selectionTimingNote:
    "We're selecting founding firms now. We'll discuss timing on your walkthrough and agree on a start window with your firm before you send any live files.",
  firstCallNote:
    "Have five candidate matters in mind. No client names or files are needed for the walkthrough.",
  fileOneHandoffNote:
    "Before admission, we agree with your team on how you'll share the selected matter's authorizations and existing records, where your paralegal will see status and decisions, and where we'll return the completed packet. We walk through those steps with a simulated matter before requesting live files.",
  loiDisclosure:
    "A founding letter records intent and grants no live-file authority. Signing creates no payment obligation. It includes confidentiality for non-public information shared during onboarding review.",
  loiReadinessNote:
    `The ${FIXED_BASE_FEE_FMT} per-matter reorder rate runs for 12 months from first live matter admission. Before any live work begins, both parties sign the MSA, HIPAA BAA, and Firm Policy Card, agree on a start window in writing, and Catena completes production and compliance readiness.`,
  loiReadinessSummary:
    "Cohort 1 reorder rate protection runs for 12 months from first live matter admission. Before any live work begins, both parties sign the MSA, HIPAA BAA, and Firm Policy Card, agree on a start window in writing, and Catena completes production and compliance readiness.",
  buyerOffset: {
    standaloneDemandLow: "$500",
    standaloneDemandHigh: "$800",
    incrementalFollowThroughLow: "$200",
    incrementalFollowThroughHigh: "$500",
    summary:
      `For firms already paying $500 to $800 for standalone demand drafting, upgrading to Catena's ${FIXED_BASE_FEE_FMT} fixed base fee adds complete treatment follow-through, itemized bill reconciliation, and a finished demand package for $200 to $500 incremental per matter.`,
  },
  milestones: [
    {
      index: 1,
      share: `${MILESTONE_1_PCT}%`,
      amount: MILESTONE_1_FEE_FMT,
      title: "Admission and Baseline Inventory",
      timing: "7\u201310 days after matter admission",
      deliverable:
        "7\u201310 days after we admit each matter, we deliver a baseline inventory of known providers, records and bills on hand, requests sent, gaps, and pending approvals or responses. Gaps include balance-only statements, silent denials and treatment we could not verify. Each open item has an owner and a next step. We update the inventory as information arrives.",
      rule: "Only the inventory is due by day 10. Treatment, provider responses and your attorney's instructions affect when the demand can be drafted.",
    },
    {
      index: 2,
      share: `${MILESTONE_2_PCT}%`,
      amount: MILESTONE_2_FEE_FMT,
      title: "First Verified Collection and Resolution Cycle",
      timing: "Active follow-through",
      deliverable:
        "Verified itemized bills (CMS-1500 / UB-04) and clinical records reconciled against treatment visits, with firm decisions resolved through Morning Glance.",
      rule: MILESTONE_TWO_RULE,
    },
    {
      index: 3,
      share: `${MILESTONE_3_PCT}%`,
      amount: MILESTONE_3_FEE_FMT,
      title: "Accepted Handover and Attorney-Ready Demand Package",
      timing: "Verified completion",
      deliverable:
        "Complete draft demand letter ready for attorney review in the firm's format (with page-cited chronology, reconciled specials and bill-to-visit audit, exhibits index, and explicit gaps list), or a clean reconciled packet for firms using their own drafting tool.",
      rule: `${MILESTONE_3_PCT}% held back until your firm accepts handover.`,
    },
  ],
  endingAndMonth6Rule: {
    headline: "How matters conclude past Month 6 or upon early cancellation",
    body: `The final ${MILESTONE_3_PCT}% (${MILESTONE_3_FEE_FMT}) is earned when your firm accepts the handover. Normally that is the attorney-ready demand package. If a matter cannot reach demand by Month 6 because the client is still treating or a provider has not produced records, you choose: take a verified handover of everything completed, with a list of what is outstanding, or keep the matter active month to month at ${MONTHLY_CONTINUATION_FEE_FMT} per matter per month (with the final ${MILESTONE_3_FEE_FMT} earned at eventual handover). ${CANCELLATION_RULE}`,
  },
  demandPackageDeliverable: {
    includedHeadline: `Included in the ${FIXED_BASE_FEE_FMT} fixed base fee`,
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
          "We index exhibits, list open records and cutoff questions, and flag possible reimbursement issues in the records we review. We identify your firm's follow-up owner. Your firm retains lien resolution, insurer negotiation and control of funds.",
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
    renewalPolicy: "No automatic renewal.",
    extraProviderAmountFormatted: EXTRA_PROVIDER_FEE_FMT,
    extraProviderFee: `${EXTRA_PROVIDER_FEE_FMT} each, with firm notice`,
    continuationFee: `${MONTHLY_CONTINUATION_FEE_FMT} per matter per month`,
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
      label: "Additional provider",
      value: `${EXTRA_PROVIDER_FEE_FMT} each, with firm notice`,
    },
    {
      label: "Copy and retrieval fees",
      value: "Passed through at cost",
    },
    {
      label: "Optional continuation after month six",
      value: `${MONTHLY_CONTINUATION_FEE_FMT} per matter per month`,
    },
  ],
  optionalUpstreamIntake: {
    name: "Case Assessment",
    extraFeeFormatted: CASE_ASSESSMENT_FEE_FMT,
    perAssessedMatterFormatted: `${CASE_ASSESSMENT_FEE_FMT} per assessed matter.`,
    summary:
      "Request crash reports, review available coverage information and prepare intake materials and draft limitation dates for counsel to confirm.",
    fee: `${CASE_ASSESSMENT_FEE_FMT} per assessed matter.`,
    note: `Firms may start earlier with Case Assessment at ${CASE_ASSESSMENT_FEE_FMT} per assessed matter. This covers requesting crash reports, reviewing available coverage information and preparing intake materials and draft limitation dates for counsel to confirm. Claim opening and letters of representation are included either way.`,
  },
  optionalGroups: [
    {
      name: "Case Assessment",
      status: "Optional" as const,
      wording: `${CASE_ASSESSMENT_FEE_FMT} per assessed matter.`,
      detail:
        "Request crash reports, review available coverage information and prepare intake materials and draft limitation dates for counsel to confirm.",
      arrangedSeparately: false,
    },
    {
      name: "Demand Follow-Up & Offers",
      status: "Optional" as const,
      wording:
        "Arranged separately. You decide which matters each service covers, and we agree a start date. Ask us about timing.",
      detail:
        "From sent demand to an offer counsel can act on. Separate agreement and start date; your firm defines which matters it covers by naming files or by rule.",
      arrangedSeparately: true,
    },
    {
      name: "Liens & Closing",
      status: "Optional" as const,
      wording:
        "Arranged separately. You decide which matters each service covers, and we agree a start date. Ask us about timing.",
      detail:
        "From settlement to a closing statement ready for review. Separate agreement and start date; your firm defines which matters it covers by naming files or by rule.",
      arrangedSeparately: true,
    },
  ],
  separateServicesBoundary:
    "Demand Follow-Up & Offers and Liens & Closing each have their own agreement and start date. Your firm defines which matters each service covers, by naming files or by rule.",
} as const;
