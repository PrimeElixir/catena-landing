export const SAMPLE_TAG =
  "Simulated sample data. No real patient or client information.";

function fmtDollars(cents: number): string {
  const dollars = (cents / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `$${dollars}`;
}

export const MONDAY_MEMO = {
  isSimulated: true,
  firmName: "Mercer & Thorne Injury Law",
  totalPreSuitCases: "200 pre-suit cases (simulated)",
  totalCasesCount: 200,
  baseReadyCount: 38,
  baseHandlingCount: 160,
  dateLabel: "Monday, 7:02 AM",
  syncLabel: "Simulated firm workflow · portable status and packet handoff",
  footerHealth: "All 200 simulated matters current",
  summaryBands: [
    {
      id: "ready",
      tone: "emerald",
      status: "Ready for demand",
      amount: "$412,840",
      count: "38 cases",
      detail: "Clinical notes and itemized bills reconciled to visits.",
    },
    {
      id: "chasing",
      tone: "neutral",
      status: "Catena is handling",
      amount: "$1,486,320",
      count: "160 cases",
      detail:
        "Scheduled provider follow-ups and retrieval running. No staff action needed today.",
    },
  ],
  decisions: [
    {
      id: "elena",
      matterNum: "1894",
      matterCode: "Sample Matter #1894",
      headline: "Elena · Cinderbrook Neurology Group",
      rowLabel: "#1894 · Records fee approval",
      governanceTier: "yellow" as const,
      governanceLabel: "Yellow · Operational judgment",
      owner: "Maya Torres, Paralegal",
      recipientName: "Maya Torres",
      recipientRole: "Paralegal",
      recipientEmail: "mtorres@mercerthorne.example",
      senderName: "Catena",
      senderEmail: "decisions@catena.example",
      emailSubject: "#1894 · Records fee approval needed",
      emailTimestamp: "Mon 7:02 AM",
      emailGreeting: "Hi Maya,",
      emailParagraphs: [
        "Cinderbrook Neurology requested $380 for the full historical chart. We confirmed that accident-date-forward records are available for $65.",
        "We already have the prior lumbar records on file.",
        "Your firm's prepayment policy requires approval before we proceed.",
      ],
      emailQuestion: "Which records should we request?",
      emailFollowupNote:
        "Once approved, we'll submit the request and follow up with the provider.",
      emailScopeNote: "This decision applies only to Matter #1894.",
      attachmentLabel: "Cinderbrook Fee Notice · Page 1",
      roleClass: "Paralegal call",
      summary:
        "Cinderbrook Neurology Group Invoice #CN-8821 requests $380.00 prepayment for the full chart; prior lumbar records are already on file.",
      decisionPrompt:
        "Should we request records from the accident date forward for $65 or the full chart for $380?",
      whyRouted:
        "Your firm's prepayment policy requires approval before we proceed.",
      proofCitation: "Cinderbrook Fee Notice · p. 1",
      proofExcerpt:
        "Cinderbrook Fee Notice (p. 1) requests $380.00 prepayment for the full 2019-present historical chart. Prior lumbar records are already on file; the accident-date forward subset is $65.00.",
      sourceLinkLabel: "Cinderbrook Fee Notice · Page 1",
      sourcePreview: {
        docTitle: "Cinderbrook Neurology Group · Records Fee Notice (p. 1)",
        docMeta: "Invoice #CN-8821 · Matter #1894 · Simulated source excerpt",
        rows: [
          {
            label: "Full chart (2019-present)",
            detail: "310 estimated pages · prepayment required before release",
            value: "$380.00",
          },
          {
            label: "Accident-date forward subset",
            detail: "04/09-present · 48 estimated pages · statutory copy rate",
            value: "$65.00",
          },
          {
            label: "Already on file at firm",
            detail: "2021-2023 prior lumbar clinic notes & imaging verified in folder",
            value: "Held",
          },
        ],
        footnote:
          "Catena verified the prior lumbar records already held in your file before routing this prepayment choice.",
      },
      firmRule:
        "Firm Policy Card: Prepayment fees over your firm threshold require paralegal or firm approval before release.",
      escalation: {
        targetName: "Kate Mercer",
        targetRole: "Attorney",
        targetEmail: "kmercer@mercerthorne.example",
        includedSummary: "Original request and supporting evidence",
        forwardedSubject: "Fwd: #1894 · Records fee approval needed",
        forwardedTimestamp: "Mon 7:05 AM",
      },
      policyPromotion: {
        matchingOptionId: "elena-opt-a",
        patternHeadline: "You've made this decision 6 times.",
        patternSummary:
          "Across six similar requests, you've consistently approved accident-date records when prior records were already on file.",
        historyCaption: "6 of 6 matching decisions · Same outcome",
        priorHistory: [
          {
            matter: "#1412",
            when: "11 weeks ago",
            fee: "$58",
            basis: "Prior lumbar records on file · Accident-date subset",
            outcome: "Approved subset",
          },
          {
            matter: "#1509",
            when: "9 weeks ago",
            fee: "$62",
            basis: "Prior lumbar records on file · Accident-date subset",
            outcome: "Approved subset",
          },
          {
            matter: "#1624",
            when: "6 weeks ago",
            fee: "$65",
            basis: "Prior lumbar records on file · Accident-date subset",
            outcome: "Approved subset",
          },
          {
            matter: "#1703",
            when: "4 weeks ago",
            fee: "$55",
            basis: "Prior lumbar records on file · Accident-date subset",
            outcome: "Approved subset",
          },
          {
            matter: "#1811",
            when: "2 weeks ago",
            fee: "$64",
            basis: "Prior lumbar records on file · Accident-date subset",
            outcome: "Approved subset",
          },
        ],
        currentHistoryEntry: {
          matter: "#1894",
          when: "Today (current)",
          fee: "$65",
          basis: "Prior lumbar records on file · Accident-date subset",
          outcome: "Approved subset",
        },
        ruleTitle: "Cinderbrook Neurology · Accident-date records subset",
        ruleLead:
          "Automatically request accident-date records from Cinderbrook Neurology when:",
        provider: "Cinderbrook Neurology Group",
        maxFee: "$65",
        conditions: [
          "Prior lumbar records are already on file.",
          "The matter meets the firm's approved records-scope criteria.",
          "The provider fee is $65 or less.",
        ],
        exceptionsSummary:
          "Requests outside these conditions will continue to require review.",
        exceptionsList: [
          "Provider fees above $65 (including full-chart requests)",
          "Matters without prior lumbar records verified on file",
          "Requests outside the firm's approved records-scope criteria",
        ],
        authorizedByMaya:
          "Maya Torres, Senior Paralegal (firm-delegated operational rule authority)",
        authorizedByKate:
          "Kate Mercer, Attorney (firm policy authority)",
        policyApproverName: "Kate Mercer, Attorney",
        nextMatchingRequest: {
          title: "Cinderbrook Neurology · $60 records request",
          matterRef: "Next simulated matter · #1938",
          checks: [
            "Provider matches approved rule",
            "Required prior records are on file",
            "Firm-approved scope criteria satisfied",
            "Fee within authorized limit",
          ],
          headline: "Handled automatically under your firm's approved policy.",
          subcopy: "No action required from your team.",
        },
        outOfPolicyException: {
          title: "$95 records request · Approval required",
          matterRef: "Simulated exception · #1944",
          detail: "This request exceeds your firm's $65 authorization limit.",
          routing:
            "Routed to an authorized firm decision-maker as a Yellow review item.",
        },
      },
      quickOptionId: "elena-opt-a",
      quickLabel: "Request subset ($65)",
      options: [
        {
          id: "elena-opt-a",
          label: "Request subset ($65)",
          emailButtonLabel: "Request accident-date records · $65",
          confirmTitle: "Approved · $65 accident-date records",
          confirmBody:
            "Catena will submit the request and follow up with Cinderbrook Neurology.",
          targetBucket: "handling" as const,
          outcome:
            "Approved · $65 accident-date records. Matter #1894 stays in active retrieval with Catena.",
          nextStep:
            "Catena will submit the request and follow up with Cinderbrook Neurology.",
        },
        {
          id: "elena-opt-b",
          label: "Approve full chart ($380)",
          emailButtonLabel: "Approve full chart · $380",
          confirmTitle: "Approved · $380 full chart",
          confirmBody:
            "Catena will submit the full-chart request and follow up with Cinderbrook Neurology.",
          targetBucket: "handling" as const,
          outcome:
            "Approved · $380 full chart. Matter #1894 stays in active retrieval with Catena.",
          nextStep:
            "Catena will submit the full-chart request and follow up with Cinderbrook Neurology.",
        },
      ],
    },
    {
      id: "drew",
      matterNum: "2012",
      matterCode: "Sample Matter #2012",
      headline: "Drew · Aldervale Physical Therapy",
      rowLabel: "#2012 · Demand timing",
      governanceTier: "red" as const,
      governanceLabel: "Red · Attorney judgment",
      owner: "Kate Mercer, Attorney",
      recipientName: "Kate Mercer",
      recipientRole: "Attorney",
      recipientEmail: "kmercer@mercerthorne.example",
      senderName: "Catena",
      senderEmail: "decisions@catena.example",
      emailSubject: "#2012 · Demand timing decision",
      emailTimestamp: "Mon 7:04 AM",
      emailGreeting: "Hi Kate,",
      emailParagraphs: [
        "We've verified 14 physical therapy visits totaling $2,583.64 through July 31.",
        "Four additional August visits are awaiting a signed treatment note. The pending documentation references a lumbar exacerbation.",
      ],
      emailQuestion: "How would you like us to proceed?",
      emailFollowupNote:
        "We'll continue the records follow-up or prepare the draft according to your direction.",
      emailScopeNote: null,
      attachmentLabel: "Aldervale PT Visit Ledger",
      roleClass: "Attorney boundary",
      summary:
        "The July total is $2,583.64 across 14 verified visits. Four August visits appear on the ledger, and an August note awaits signature.",
      decisionPrompt:
        "Should we wait for four August PT visits or draft through July 31?",
      whyRouted:
        "Your firm reserves the cutoff decision for counsel.",
      proofCitation: "Aldervale PT Ledger · p. 9 / Intake Note p. 3",
      proofExcerpt:
        "Aldervale PT Ledger (p. 9) and Intake Note (p. 3) verify 14 visits through July 31 ($2,583.64). Four August visits appear on the portal ledger with a lumbar exacerbation note awaiting therapist signature.",
      sourceLinkLabel: "Aldervale PT Visit Ledger",
      sourcePreview: {
        docTitle: "Aldervale Physical Therapy · Visit Ledger (p. 9)",
        docMeta: "Matter #2012 · Cross-checked against Intake Note p. 3 · Simulated",
        rows: [
          {
            label: "05/12 - 07/31 (14 visits)",
            detail: "CPT 97162 / 97110 / 97140 · 14 signed daily SOAP notes matched",
            value: "$2,583.64",
          },
          {
            label: "08/04 - 08/14 (4 visits)",
            detail: "Billed on portal ledger · 08/14 lumbar exacerbation note unsigned",
            value: "Awaiting note",
          },
          {
            label: "Audit status",
            detail: "Unsigned August visits stay outside verified specials until signed",
            value: "Held",
          },
        ],
        footnote:
          "Attorney judgment controls whether to wait for the signed August exacerbation note or prepare an interim draft through July 31.",
      },
      firmRule:
        "Attorney Choice: Hold demand preparation while Catena chases the 4 August visits, or direct an interim demand draft on the July 31 cutoff ($2,583.64).",
      escalation: null,
      policyPromotion: null,
      quickOptionId: "drew-opt-a",
      quickLabel: "Wait for August notes",
      options: [
        {
          id: "drew-opt-a",
          label: "Wait for August notes",
          emailButtonLabel: "Wait for August documentation",
          confirmTitle: "Direction recorded · Wait for August documentation",
          confirmBody:
            "Catena will hold demand drafting on Matter #2012 and continue following up with Aldervale Physical Therapy for the signed August treatment note.",
          targetBucket: "handling" as const,
          outcome:
            "Direction recorded · Wait for August documentation. Matter #2012 stays active with Catena while chasing the signed August note.",
          nextStep:
            "Catena will hold demand drafting on Matter #2012 and continue following up with Aldervale Physical Therapy for the signed August treatment note.",
        },
        {
          id: "drew-opt-b",
          label: "Draft through July 31",
          emailButtonLabel: "Draft through July 31",
          confirmTitle: "Direction recorded · Draft through July 31",
          confirmBody:
            "Catena will prepare the interim demand draft through July 31 ($2,583.64 across 14 verified visits) and flag the four pending August visits for counsel review.",
          targetBucket: "ready" as const,
          outcome:
            "Direction recorded · Draft through July 31 ($2,583.64). Matter #2012 moved to Ready for demand.",
          nextStep:
            "Catena will prepare the interim demand draft through July 31 ($2,583.64 across 14 verified visits) and flag the four pending August visits for counsel review.",
        },
      ],
    },
  ],
};

export interface AlderCreekExtractLine {
  lineNo: number;
  date: string;
  code: string;
  label: string;
  cents: number;
  amount: string;
}

export const ALDER_CREEK_14_LINES: readonly AlderCreekExtractLine[] = [
  { lineNo: 1, date: "04/12", code: "99204", label: "Initial ortho eval", cents: 48500, amount: "$485.00" },
  { lineNo: 2, date: "04/12", code: "72050", label: "Cervical X-rays", cents: 21000, amount: "$210.00" },
  { lineNo: 3, date: "04/12", code: "72110", label: "Lumbar X-rays", cents: 21500, amount: "$215.00" },
  { lineNo: 4, date: "04/12", code: "L0120", label: "Cervical collar", cents: 8500, amount: "$85.00" },
  { lineNo: 5, date: "05/08", code: "99214", label: "MRI review", cents: 33000, amount: "$330.00" },
  { lineNo: 6, date: "05/08", code: "L0625", label: "Lumbar orthosis", cents: 14000, amount: "$140.00" },
  { lineNo: 7, date: "05/29", code: "99214", label: "Ortho follow-up", cents: 33000, amount: "$330.00" },
  { lineNo: 8, date: "06/05", code: "99213", label: "Pre-proc. consult", cents: 21500, amount: "$215.00" },
  { lineNo: 9, date: "06/12", code: "64493", label: "Facet inj. L4-L5", cents: 84000, amount: "$840.00" },
  { lineNo: 10, date: "06/12", code: "+64494", label: "Facet inj. L5-S1", cents: 38000, amount: "$380.00" },
  { lineNo: 11, date: "06/12", code: "J3301", label: "Triamcinolone x4", cents: 9500, amount: "$95.00" },
  { lineNo: 12, date: "06/26", code: "99214", label: "Post-inj. check", cents: 33000, amount: "$330.00" },
  { lineNo: 13, date: "07/14", code: "99214", label: "Progress exam", cents: 33000, amount: "$330.00" },
  { lineNo: 14, date: "07/28", code: "99213", label: "Discharge exam", cents: 21500, amount: "$215.00" },
];

export interface LedgerExcerptRow {
  dos: string;
  code: string;
  description: string;
  billed: string;
  noteStatus: string;
  tone: "ok" | "admin" | "gap";
}

export interface MatterLineItem {
  id: string;
  exhibitCode: string;
  provider: string;
  codes: string;
  rawCents: number;
  adminExclCents: number;
  billedCents: number;
  verifiedCents: number;
  pendingCents: number;
  isPendingRetrieval?: boolean;
  citation: string;
  status: string;
  excerptTitle: string;
  excerptBody: string;
  supportingBill: {
    formType: string;
    serviceWindow: string;
    billedLines: string;
    auditStamp: string;
    closingUpdate?: string;
    ledgerExcerpt?: LedgerExcerptRow[];
  };
  rawAmount: string;
  adminAmount: string;
  amount: string;
  verifiedAmount: string;
  pendingAmount: string;
}

const MATTER_2048_LINE_ITEMS: MatterLineItem[] = [
  {
    id: "redwood-ems",
    exhibitCode: "Ex. A",
    provider: "Redwood Valley EMS",
    codes: "HCPCS A0429 / A0425 (BLS Emergency & Ground Mileage)",
    rawCents: 118000,
    adminExclCents: 0,
    billedCents: 118000,
    verifiedCents: 118000,
    pendingCents: 0,
    citation: "Ex. A-R1 & Ex. A-B1",
    status: "Verified itemized",
    excerptTitle: "Redwood Valley EMS Scene Run Sheet (Ex. A-R1) & Bill (Ex. A-B1)",
    excerptBody:
      "Scene response run sheet (Ex. A-R1) matched to April 9 rear-end collision at an intersection (17:18 EDT). CMS-1500 HCPCS codes A0429 (BLS Emergency) and A0425 (8 ground miles) verified on itemized EMS transport bill (Ex. A-B1) against Lindenwood Regional ED arrival timestamp (17:42 EDT).",
    supportingBill: {
      formType: "Scene Run Sheet (Ex. A-R1) & Itemized CMS-1500 EMS Bill (Ex. A-B1)",
      serviceWindow: "04/09 (17:18 EDT Scene \u2192 17:42 EDT ED)",
      billedLines:
        "A0429 BLS Emergency Base Rate ($980.00), A0425 Ground Mileage, 8 Miles ($200.00)",
      auditStamp: "Verified against EMS Scene Run Sheet Ex. A-R1; distinct from hospital ED.",
    },
  },
  {
    id: "alder-creek",
    exhibitCode: "Ex. B",
    provider: "Alder Creek Orthopedics",
    codes: "14 itemized service lines (99204 / 99214 / 64493 / +64494 / J3301 x 4 / L0625)",
    rawCents: 420000,
    adminExclCents: 0,
    billedCents: 420000,
    verifiedCents: 420000,
    pendingCents: 0,
    citation: "Ex. B-B1 (08/06) · Ex. B-N1–N12",
    status: "Verified (14 lines)",
    excerptTitle:
      "Alder Creek Orthopedics Consolidated Itemized Billing Extract · Ex. B-B1",
    excerptBody:
      "14 itemized service lines reconciled across signed clinic and procedure notes (Ex. B-N1–N12). Bare Balance Summary #BS-401 (Ex. B-REJ, dated 08/02) was rejected 08/04; replacement extract Ex. B-B1 arrived 08/06 and reconciled 08/07.",
    supportingBill: {
      formType:
        "14-Line Consolidated Itemized Billing Extract (Ex. B-B1, rec'd 08/06)",
      serviceWindow: "04/12 to 07/28",
      billedLines:
        "04/12: 99204 ($485), 72050 ($210), 72110 ($215), L0120 ($85) = $995 · 05/08: 99214 ($330), L0625 ($140) = $470 · 05/29 & 06/05: 99214 ($330), 99213 ($215) = $545 · 06/12: 64493 ($840), +64494 ($380), J3301 x 4 ($95) = $1,315 · 06/26, 07/14, 07/28: 99214 x 2 ($660), 99213 ($215) = $875",
      auditStamp:
        "All 14 itemized lines matched to signed clinic/procedure notes (Ex. B-N1–N12) on 08/07; supersedes Ex. B-REJ (#BS-401).",
    },
  },
  {
    id: "clearview-imaging",
    exhibitCode: "Ex. C",
    provider: "Clearview Spine Imaging",
    codes: "CPT 72148 TC+26 (Lumbar MRI)",
    rawCents: 184000,
    adminExclCents: 0,
    billedCents: 184000,
    verifiedCents: 184000,
    pendingCents: 0,
    citation: "Ex. C-R1 · Ex. C-B1 (TC+26)",
    status: "Verified itemized",
    excerptTitle:
      "Clearview Spine Imaging Lumbar MRI (Ex. C-R1) & Itemized Bill (Ex. C-B1)",
    excerptBody:
      "May 3 lumbar MRI without contrast confirmed focal L4-L5 posterior disc protrusion with mild bilateral neural foraminal narrowing. Ordered on 04/12 by Alder Creek Orthopedics with verified technical and radiologist split.",
    supportingBill: {
      formType: "MRI Report (Ex. C-R1) & Itemized Imaging Bill (Ex. C-B1 TC+26)",
      serviceWindow: "05/03",
      billedLines:
        "72148-TC Facility ($1,320.00), 72148-26 Radiologist Read ($520.00)",
      auditStamp:
        "Referral order matched to 04/12 Alder Creek Ortho note (Ex. B-N1); no duplicate imaging charge.",
    },
  },
  {
    id: "briarwood-pt",
    exhibitCode: "Ex. D",
    provider: "Briarwood Physical Therapy",
    codes: "CPT 97162 / 97110 / 97140 (11 verified, 1 held out, 1 admin excluded)",
    rawCents: 271500,
    adminExclCents: 7500,
    billedCents: 264000,
    verifiedCents: 242000,
    pendingCents: 22000,
    citation: "Ex. D-B1 (13 entries) · Ex. D-S1–S11",
    status: "07/19 held out ($220.00)",
    excerptTitle:
      "Briarwood Physical Therapy CPT Visit Ledger (Ex. D-B1) & Audit Exception #BV-07",
    excerptBody:
      "Raw ledger (Ex. D-B1) totals $2,715.00: Catena excluded the $75.00 missed-visit admin fee (06/18 ADMIN-NS) before clinical totals ($2,640.00), verified 11 signed daily SOAP notes (Ex. D-S1–S11 = $2,420.00), and held out $220.00 (07/19 CPT 97110 x 2) while pursuing the missing signed note opened August 5.",
    supportingBill: {
      formType: "Itemized CPT Visit Ledger (Ex. D-B1 · 13 Entries)",
      serviceWindow: "05/10 to 07/28 (11 verified visits · $75 admin · $220 Gap 01)",
      billedLines:
        "$2,715.00 raw less $75.00 admin (06/18 ADMIN-NS) = $2,640.00 clinical billed; 11 signed SOAP notes verified (Ex. D-S1–S11) = $2,420.00; 07/19 CPT 97110 x 2 ($220.00) held out on Aug 10",
      auditStamp:
        "Aug 5: Supplemental SOAP note request opened upon #BV-07 mismatch. Aug 10: Held outside $9,640.00 verified interim specials while note chase stayed open.",
      closingUpdate:
        "Later closing update (post-interim draft): Three PT follow-ups completed 08/05 to 08/19 without note return. On August 20, Catena closed the $220.00 exclusion under the Firm Policy Card and routed the combined $295.00 ($75 + $220) balance question to Maya Torres for disbursement follow-up (an excluded charge does not establish a debt owed by the client; optional counsel override only). Verified specials stay $9,640.00 interim / $13,060.00 Aug 28 final.",
      ledgerExcerpt: [
        {
          dos: "06/11",
          code: "97110 / 97140",
          description: "Manual Myofascial Release & Exercise",
          billed: "$220.00",
          noteStatus: "Signed SOAP · Ex. D-S6",
          tone: "ok" as const,
        },
        {
          dos: "06/18",
          code: "ADMIN-NS",
          description: "No-Show / Missed Appt Administrative Fee",
          billed: "$75.00",
          noteStatus: "NO VISIT · Excluded before clinical",
          tone: "admin" as const,
        },
        {
          dos: "07/14",
          code: "97110 / 97140",
          description: "Work-Tolerance Conditioning Session",
          billed: "$220.00",
          noteStatus: "Signed SOAP · Ex. D-S10",
          tone: "ok" as const,
        },
        {
          dos: "07/19",
          code: "97110 x 2",
          description: "Therapeutic Exercise",
          billed: "$220.00",
          noteStatus:
            "NONE · Audit Flag #BV-07 · Aug 5 SOAP request open ($220.00 held out)",
          tone: "gap" as const,
        },
        {
          dos: "07/28",
          code: "97110 / 97140",
          description: "Discharge Functional Assessment & Home Plan",
          billed: "$220.00",
          noteStatus: "Signed SOAP · Ex. D-S11",
          tone: "ok" as const,
        },
      ],
    },
  },
  {
    id: "lindenwood-ed",
    exhibitCode: "Ex. E",
    provider: "Lindenwood Regional Medical Center ED",
    codes: "Pending April 9 ED Chart & Facility UB-04",
    rawCents: 0,
    adminExclCents: 0,
    billedCents: 0,
    verifiedCents: 0,
    pendingCents: 0,
    isPendingRetrieval: true,
    citation: "Ex. E · Retrieval active (08/10 interim = $0.00)",
    status: "Retrieval active ($0.00 interim)",
    excerptTitle:
      "Lindenwood Regional Medical Center ED Retrieval Log · August 10 Interim Status",
    excerptBody:
      "On August 10, the April 9 emergency department chart and facility UB-04 remain outstanding and contribute $0.00 to the $9,640.00 interim subtotal. Retrieval opened 04/14, re-authorized by Maya Torres 05/19 after 05/12 HIM rejection, resubmitted 05/20, and escalated 07/29. Kate directed the August 10 interim draft, continued ED retrieval, and a release hold.",
    supportingBill: {
      formType: "Retrieval & Audit Clearance Log (Exhibit E)",
      serviceWindow: "04/09 ED Arrival (17:42 EDT) · Aug 10 Status: Pending",
      billedLines:
        "Contributes $0.00 on August 10 interim draft; Catena owns active follow-through",
      auditStamp:
        "Aug 8 Morning Glance \u2192 Aug 10 Kate Mercer directed interim $9,640 draft, continued ED retrieval, and release hold.",
      closingUpdate:
        "August 28 final PDF update: Following 08/25 HIM Director escalation, Catena obtained and verified Lindenwood Regional Medical Center's 04/09 ED chart (Ex. E-R1–R5) and $3,420.00 UB-04 (Ex. E-B1: Rev 0450/99284 $1,680, Rev 0350/72125 $1,540, Rev 0250 $200; employed staff, distinct from EMS) on August 27, raising verified specials from $9,640.00 to $13,060.00.",
    },
  },
].map((row) => ({
  ...row,
  rawAmount: fmtDollars(row.rawCents),
  adminAmount: row.adminExclCents > 0 ? `-${fmtDollars(row.adminExclCents)}` : "$0.00",
  amount: row.isPendingRetrieval ? "Pending" : fmtDollars(row.billedCents),
  verifiedAmount: fmtDollars(row.verifiedCents),
  pendingAmount: fmtDollars(row.pendingCents),
}));

const totalRawCents = MATTER_2048_LINE_ITEMS.reduce((acc, r) => acc + r.rawCents, 0);
const totalAdminExclCents = MATTER_2048_LINE_ITEMS.reduce(
  (acc, r) => acc + r.adminExclCents,
  0,
);
const totalBilledCents = MATTER_2048_LINE_ITEMS.reduce(
  (acc, r) => acc + r.billedCents,
  0,
);
const totalVerifiedCents = MATTER_2048_LINE_ITEMS.reduce(
  (acc, r) => acc + r.verifiedCents,
  0,
);
const totalPendingCents = MATTER_2048_LINE_ITEMS.reduce(
  (acc, r) => acc + r.pendingCents,
  0,
);

export interface ChronologyRow {
  id: string;
  date: string;
  provider: string;
  shortLabel: string;
  exhibit: string;
  dayOffset: number;
  endDayOffset?: number;
  lineId: string;
  serviceCents: number;
  serviceFormatted: string;
  verifiedCents: number;
  pendingCents?: number;
  adminExcludedCents?: number;
  kind: "milestone" | "span" | "flag";
  internalOnly: boolean;
  event: string;
  citation: string;
  status: string;
  excerptTitle: string;
  excerptBody: string;
  cumulativeVerifiedCents: number;
  cumulativeVerifiedFormatted: string;
}

const RAW_CHRONOLOGY = [
  {
    id: "chron-1",
    date: "04/09",
    provider: "Redwood Valley EMS",
    shortLabel: "Redwood EMS",
    exhibit: "Ex. A-R1 / A-B1",
    dayOffset: 0,
    lineId: "redwood-ems",
    serviceCents: 118000,
    verifiedCents: 118000,
    kind: "milestone" as const,
    internalOnly: false,
    event:
      "Rear-end collision at an intersection (17:18 EDT); cervical collar applied for acute cervicalgia (8/10); ambulance transport arriving Lindenwood Regional ED at 17:42 EDT.",
    citation: "Ex. A-R1 · Ex. A-B1",
    status: "Verified",
    excerptTitle: "Redwood Valley EMS Scene Run Sheet (Ex. A-R1) & Bill (Ex. A-B1)",
    excerptBody:
      "Scene arrival at 17:18 EDT matching April 9 date of loss; ED drop-off at 17:42 EDT. Lindenwood Regional ED Exhibit E chart and facility bill remain pending retrieval on August 10 ($0.00 interim contribution).",
  },
  {
    id: "chron-2",
    date: "04/12",
    provider: "Alder Creek Orthopedics",
    shortLabel: "04/12 Ortho Eval",
    exhibit: "Ex. B-N1–N3",
    dayOffset: 3,
    lineId: "alder-creek",
    serviceCents: 99500,
    verifiedCents: 99500,
    kind: "milestone" as const,
    internalOnly: false,
    event:
      "Initial consult (99204, $485), C/L-spine X-rays (72050 $210, 72110 $215), and cervical collar (L0120 $85); bilateral SLR positive; lumbar MRI ordered.",
    citation: "Ex. B-N1–N3 · Ex. B-B1",
    status: "Verified ($995.00 svc)",
    excerptTitle: "Alder Creek Orthopedics Initial Consult · Ex. B-N1–N3",
    excerptBody:
      "Service-date charges total $995.00 across 4 verified lines (cumulative verified $2,175.00). Remaining 10 orthopedic lines fall on their later May, June, and July service dates.",
  },
  {
    id: "chron-3",
    date: "05/03",
    provider: "Clearview Spine Imaging",
    shortLabel: "05/03 Lumbar MRI",
    exhibit: "Ex. C-R1 / C-B1",
    dayOffset: 24,
    lineId: "clearview-imaging",
    serviceCents: 184000,
    verifiedCents: 184000,
    kind: "milestone" as const,
    internalOnly: false,
    event:
      "Lumbar spine MRI without contrast (72148 TC+26): focal L4-L5 posterior disc protrusion with mild bilateral neural foraminal narrowing.",
    citation: "Ex. C-R1 · Ex. C-B1",
    status: "Verified ($1,840.00 svc)",
    excerptTitle: "Clearview Spine Imaging MRI (Ex. C-R1) & Bill (Ex. C-B1)",
    excerptBody:
      "Radiology report and itemized TC+26 bill ($1,840.00 service charge) reconciled to April 12 orthopedic referral order (cumulative verified $4,015.00).",
  },
  {
    id: "chron-4",
    date: "05/08",
    provider: "Alder Creek Orthopedics",
    shortLabel: "05/08 MRI Review & Brace",
    exhibit: "Ex. B-N4–N5",
    dayOffset: 29,
    lineId: "alder-creek",
    serviceCents: 47000,
    verifiedCents: 47000,
    kind: "milestone" as const,
    internalOnly: false,
    event:
      "MRI review follow-up (99214, $330), flexible lumbar orthosis (L0625, $140), and referral for conservative physical therapy.",
    citation: "Ex. B-N4–N5 · Ex. B-B1",
    status: "Verified ($470.00 svc)",
    excerptTitle: "Alder Creek Orthopedics MRI Review & L0625 · Ex. B-N4–N5",
    excerptBody:
      "Matches CPT 99214 ($330.00) and HCPCS L0625 ($140.00) on Itemized Extract Ex. B-B1 (cumulative verified $4,485.00).",
  },
  {
    id: "chron-5",
    date: "05/10 to 06/11",
    provider: "Briarwood PT (6 visits) & Ortho (2 visits)",
    shortLabel: "PT (6) & Pre-Proc",
    exhibit: "Ex. B & D",
    dayOffset: 31,
    endDayOffset: 63,
    lineId: "briarwood-pt",
    serviceCents: 186500,
    verifiedCents: 186500,
    kind: "span" as const,
    internalOnly: false,
    event:
      "Briarwood PT eval (05/10, 97162) + 5 visits ($1,320.00) plus Alder Creek 05/29 re-eval (99214, $330.00) and 06/05 consent eval (99213, $215.00).",
    citation: "Ex. D-S1–S6 · Ex. B-N6–N7",
    status: "Verified ($1,865.00 svc)",
    excerptTitle: "Briarwood PT Visits 1–6 & Ortho Follow-Ups · Ex. B & D",
    excerptBody:
      "Reconciles 6 signed PT SOAP notes ($1,320.00) and 2 orthopedic evaluations ($545.00) through June 11 (cumulative verified $6,350.00).",
  },
  {
    id: "chron-6",
    date: "06/12",
    provider: "Alder Creek Orthopedics",
    shortLabel: "06/12 Facet Injections",
    exhibit: "Ex. B-N8–N9",
    dayOffset: 64,
    lineId: "alder-creek",
    serviceCents: 131500,
    verifiedCents: 131500,
    kind: "milestone" as const,
    internalOnly: false,
    event:
      "Fluoroscopy-guided lumbar facet joint injections at L4-L5 & L5-S1 (64493 $840, +64494 $380, J3301 x 4 [40 mg] $95).",
    citation: "Ex. B-N8–N9 · Ex. B-B1",
    status: "Verified ($1,315.00 svc)",
    excerptTitle:
      "Alder Creek Interventional Procedure Note · Ex. B-N8–N9",
    excerptBody:
      "Procedure charges ($1,315.00 service charge across CPT 64493, +64494, and J3301 x 4) bring cumulative interim verified specials to $7,665.00.",
  },
  {
    id: "chron-7",
    date: "06/18",
    provider: "Briarwood PT (Non-Clinical Admin)",
    shortLabel: "06/18 Admin Stripped",
    exhibit: "Ex. D-B1",
    dayOffset: 70,
    lineId: "briarwood-pt",
    serviceCents: 0,
    verifiedCents: 0,
    adminExcludedCents: 7500,
    kind: "flag" as const,
    internalOnly: true,
    event:
      "Missed-visit / no-show administrative fee ($75.00, ADMIN-NS) on Briarwood PT ledger; stripped before clinical billed totals ($9,860.00).",
    citation: "Ex. D-B1 · No SOAP",
    status: "Admin Excl. (-$75.00)",
    excerptTitle: "Briarwood PT Ledger · Ex. D-B1 (06/18 ADMIN-NS)",
    excerptBody:
      "Non-recoverable missed-appointment administrative charge ($75.00) stripped prior to clinical totals; zero impact on $7,665.00 cumulative verified subtotal.",
  },
  {
    id: "chron-8",
    date: "06/24 to 07/14",
    provider: "Briarwood PT (4 visits) & Ortho (2 visits)",
    shortLabel: "PT (4) & Re-Evals",
    exhibit: "Ex. B & D",
    dayOffset: 76,
    endDayOffset: 96,
    lineId: "alder-creek",
    serviceCents: 154000,
    verifiedCents: 154000,
    kind: "span" as const,
    internalOnly: false,
    event:
      "4 verified PT visits ($880.00, Ex. D-S7–S10) plus 06/26 post-injection and 07/14 pre-discharge Ortho visits (99214 x 2, $660.00).",
    citation: "Ex. D-S7–S10 · Ex. B-N10–N11",
    status: "Verified ($1,540.00 svc)",
    excerptTitle: "Post-Injection PT & Orthopedic Follow-Ups · Ex. B & D",
    excerptBody:
      "Reconciles $1,540.00 in verified clinical visits through July 14 (cumulative verified $9,205.00).",
  },
  {
    id: "chron-9",
    date: "07/19",
    provider: "Briarwood PT (Audit Flag #BV-07)",
    shortLabel: "07/19 Missing Note",
    exhibit: "Gap 01 · Ex. D-B1",
    dayOffset: 101,
    lineId: "briarwood-pt",
    serviceCents: 0,
    verifiedCents: 0,
    pendingCents: 22000,
    kind: "flag" as const,
    internalOnly: true,
    event:
      "Billed $220.00 (CPT 97110 x 2) lacking signed daily SOAP note. Supplemental note request opened 08/05; held out on August 10 interim draft.",
    citation: "Audit Exception #BV-07 · Ex. D-B1",
    status: "Held Out (-$220.00)",
    excerptTitle: "Bill-to-Visit Audit Exception #BV-07 · Ex. D-B1",
    excerptBody:
      "On August 10, Catena's August 5 supplemental SOAP request is active and the $220.00 charge sits outside verified specials ($9,205.00 unchanged). See the August 28 closing update for final policy closure.",
  },
  {
    id: "chron-10",
    date: "07/28",
    provider: "Ortho & Briarwood PT Discharge",
    shortLabel: "07/28 Discharge",
    exhibit: "Ex. B-N12 & Ex. D-S11",
    dayOffset: 110,
    lineId: "alder-creek",
    serviceCents: 43500,
    verifiedCents: 43500,
    kind: "milestone" as const,
    internalOnly: false,
    event:
      "Final pre-suit Ortho discharge (99213, $215.00) and 11th verified PT visit ($220.00). Consolidated 14-line Ortho extract (Ex. B-B1) rec'd 08/06, reconciled 08/07.",
    citation: "Ex. B-N12 · Ex. D-S11",
    status: "Verified ($435.00 svc)",
    excerptTitle:
      "July 28 Discharge Notes & Consolidated 14-Line Extract · Ex. B & D",
    excerptBody:
      "Final verified discharge encounters ($435.00 service charge) bring August 10 interim verified medical specials to $9,640.00.",
  },
];

const CHRONOLOGY_ROWS: ChronologyRow[] = [];
for (const row of RAW_CHRONOLOGY) {
  const prevCum = CHRONOLOGY_ROWS.length
    ? CHRONOLOGY_ROWS[CHRONOLOGY_ROWS.length - 1].cumulativeVerifiedCents
    : 0;
  const cumulativeVerifiedCents = prevCum + (row.verifiedCents || 0);
  CHRONOLOGY_ROWS.push({
    ...row,
    serviceFormatted:
      row.serviceCents > 0
        ? fmtDollars(row.serviceCents)
        : row.pendingCents
          ? `${fmtDollars(row.pendingCents)} held`
          : row.adminExcludedCents
            ? `${fmtDollars(row.adminExcludedCents)} raw`
            : "$0.00",
    cumulativeVerifiedCents,
    cumulativeVerifiedFormatted: fmtDollars(cumulativeVerifiedCents),
  });
}

export const MATTER_2048_TOTALS = {
  raw: fmtDollars(totalRawCents),
  adminExcl: fmtDollars(totalAdminExclCents),
  billed: fmtDollars(totalBilledCents),
  verified: fmtDollars(totalVerifiedCents),
  pending: fmtDollars(totalPendingCents),
  interimEd: "$0.00",
  reconciledHeadline: `${fmtDollars(totalRawCents)} raw \u2192 ${fmtDollars(totalBilledCents)} clinical \u2192 ${fmtDollars(totalVerifiedCents)} verified (Lindenwood ED pending)`,
};

export const MATTER_2048_AUGUST_28_BRIDGE = {
  headline: "August 28 update: Lindenwood Regional ED verified ($9,640 to $13,060)",
  bridgeCopy:
    "Catena obtained and verified Lindenwood Regional Medical Center's April 9 emergency department chart and $3,420.00 facility bill on August 27 (Exhibit E). Verified medical specials rose from $9,640.00 to $13,060.00. The revised draft is ready for the attorney to value and approve.",
  finalMathSummary:
    "$13,355.00 raw statements less $75.00 administrative no-show fee = $13,280.00 clinical billed, less $220.00 unsupported July 19 PT visit (closed August 20 under the Firm Policy Card after 08/05 to 08/19 follow-ups) = $13,060.00 verified. The combined $295.00 ($75.00 + $220.00) balance was routed to Maya Torres to confirm the provider balance before disbursement; holding a charge out of specials is an audit step, not a legal determination of client debt (counsel override optional).",
  retrievalMilestone:
    "Following August 25 HIM Director escalation, Lindenwood Regional ED chart (Ex. E-R1–R5) and UB-04 facility bill (Ex. E-B1: $3,420.00 across Rev 0450/99284, Rev 0350/72125, and Rev 0250) cleared audit on August 27 as distinct from Redwood Valley EMS.",
  packetDisclosure:
    "The private deliverable is a ten-page simulated review packet including selected simulated source excerpts (Ex. B-REJ, Ex. B-B1, Ex. B-N8–N9, Ex. E-B1, and Ex. D-B1 with the Ex. D-S1–S11 note inventory), not a standalone full medical-records binder. Nothing is sent until your attorney authorizes it.",
  rawFinal: "$13,355.00",
  adminFinal: "-$75.00",
  clinicalFinal: "$13,280.00",
  gapFinal: "-$220.00",
  edFinal: "+$3,420.00",
  verifiedFinal: "$13,060.00",
};

export const MATTER_2048_BINDER = {
  isSimulated: true,
  matterId: "#2048",
  stageLabel: "August 10 Interim Draft",
  publicCaption:
    "Matter #2048 · August 10 interim draft requested by counsel. $9,640 verified at this stage. The Lindenwood Regional emergency department chart and facility bill are outstanding; Catena owns retrieval.",
  caseType: "MVA Bodily Injury (Rear-End Collision)",
  clientLabel: "Sample Claimant D.R.",
  attorneyLead: "Kate Mercer, Attorney",
  paralegalLead: "Maya Torres, Paralegal",
  ownerLine: "Attorney: Kate Mercer · Paralegal: Maya Torres",
  totals: MATTER_2048_TOTALS,
  rejectedAmount: "$4,200.00 bare summary #BS-401 rejected",
  binderMeta: "4 providers verified · ED pending · Aug 10 interim ($9,640)",
  draftLetter: {
    letterheadFirm: "Mercer & Thorne Injury Law",
    letterheadSub:
      "Atlanta, Georgia · August 10 Interim Draft Prepared in Firm Format for Counsel Approval",
    reLine:
      "Re: Bodily Injury Settlement Demand | Sample Claimant D.R. | Date of Loss: 04/09 | Sample Matter #2048 (Interim Verified Specials: $9,640.00)",
    paragraphs: [
      {
        lead: "I. Collision, Emergency Response & Hospital Follow-Through.",
        runs: [
          {
            type: "text" as const,
            value:
              "On April 9 at approximately 17:18 EDT, your insured struck the rear of Claimant D.R.'s stationary vehicle at an intersection. Redwood Valley EMS responded to the scene, documented acute cervical pain (8/10), applied a cervical collar, and transported Claimant D.R. to Lindenwood Regional Medical Center ED arriving at 17:42 EDT (",
          },
          {
            type: "cite" as const,
            lineId: "redwood-ems",
            label: "$1,180.00 · Ex. A-B1 EMS",
          },
          {
            type: "text" as const,
            value:
              "). Emergency department facility documentation and billing (",
          },
          {
            type: "cite" as const,
            lineId: "lindenwood-ed",
            label: "Ex. E · Pending ($0.00 interim)",
          },
          {
            type: "text" as const,
            value: ") will be supplemented upon hospital production.",
          },
        ],
      },
      {
        lead: "II. Orthopedic Evaluation & Objective MRI Pathology.",
        runs: [
          {
            type: "text" as const,
            value:
              "Three days post-collision, on April 12, Claimant D.R. presented to Alder Creek Orthopedics with persistent neck stiffness and radiating lumbar pain, documented by cervical and lumbar radiographs and bracing ($995.00; $2,175.00 cumulative through April 12). Pursuant to referral, a May 3 lumbar MRI at Clearview Spine Imaging confirmed a focal L4-L5 posterior disc protrusion (",
          },
          {
            type: "cite" as const,
            lineId: "clearview-imaging",
            label: "$1,840.00 · Ex. C-R1 / C-B1",
          },
          {
            type: "text" as const,
            value: "; $4,015.00 cumulative through May 3).",
          },
        ],
      },
      {
        lead: "III. Interventional Procedures, Rehabilitation & Impact.",
        runs: [
          {
            type: "text" as const,
            value:
              "Following prescription of a flexible lumbar orthosis (HCPCS L0625), Claimant D.R. completed a moderate-complexity PT evaluation (CPT 97162) on May 10 and ten subsequent documented sessions at Briarwood Physical Therapy (",
          },
          {
            type: "cite" as const,
            lineId: "briarwood-pt",
            label: "$2,420.00 · Ex. D-B1 Ledger",
          },
          {
            type: "text" as const,
            value:
              "). When radicular lumbar pain persisted, Alder Creek Orthopedics performed fluoroscopy-guided lumbar facet joint injections at L4-L5 and L5-S1 on June 12 (CPT 64493, +64494, J3301 x 4 units; $1,315.00; $7,665.00 cumulative) and continued care through pre-suit discharge on July 28 (",
          },
          {
            type: "cite" as const,
            lineId: "alder-creek",
            label: "$4,200.00 · Ex. B-B1 Extract",
          },
          {
            type: "text" as const,
            value:
              "). Claimant D.R. missed four workdays (covered under salaried PTO; no separate wage-loss claim) and experienced sleep disruption and lifting/driving limitations through discharge.",
          },
        ],
      },
    ],
    demandFigureBox: {
      label: "Settlement Demand: [Demand amount]",
      value:
        "Attorney sets valuation, makes final edits, and authorizes sending. Neither document receipt nor a review date authorizes release.",
    },
  },
  chronology: CHRONOLOGY_ROWS,
  lineItems: MATTER_2048_LINE_ITEMS,
  exhibits: [
    {
      code: "Ex. A",
      title: "Redwood Valley EMS · Scene Run Sheet & Itemized EMS Transport Bill",
      pages: "Ex. A-R1 & Ex. A-B1",
      status: "Verified ($1,180.00)",
    },
    {
      code: "Ex. B",
      title:
        "Alder Creek Orthopedics · Clinic/Proc. Notes & 14-Line Itemized Extract",
      pages: "Ex. B-N1–N12 & Ex. B-B1",
      status: "Verified ($4,200.00)",
    },
    {
      code: "Ex. C",
      title: "Clearview Spine Imaging · Lumbar MRI Report & Itemized Imaging Bill",
      pages: "Ex. C-R1 & Ex. C-B1",
      status: "Verified ($1,840.00)",
    },
    {
      code: "Ex. D",
      title:
        "Briarwood Physical Therapy · 11 Signed Daily SOAP Notes & Itemized CPT Ledger",
      pages: "Ex. D-S1–S11 & Ex. D-B1",
      status: "11 verified ($2,420.00) · $75 admin · $220 Gap 01",
    },
    {
      code: "Ex. E",
      title:
        "Lindenwood Regional Medical Center ED · April 9 ED Chart & Facility UB-04",
      pages: "Ex. E-R1–R5 & Ex. E-B1 (Pending 08/10)",
      status: "Retrieval active ($0.00 interim)",
    },
  ],
  gaps: [
    {
      code: "Gap 01",
      title:
        "07/19 Briarwood PT billed visit (#BV-07 · $220.00 CPT 97110 x 2) missing signed daily SOAP note",
      action:
        "Aug 5 supplemental SOAP note request active on Aug 10 interim ($220.00 held out of $9,640.00 verified; $75.00 missed-visit admin fee excluded before clinical totals). See the August 28 closing update for final disposition.",
    },
    {
      code: "Gap 02",
      title:
        "Lindenwood Regional Medical Center ED chart & facility UB-04 (April 9, 17:42 EDT)",
      action:
        "Outstanding on August 10 interim ($0.00 contributed); Kate Mercer directed interim draft, continued ED retrieval, and release hold. See the August 28 closing update for final ED verification.",
    },
    {
      code: "Disbursement",
      title: "Health-plan subrogation itemization (Firm Disbursement Owner)",
      action:
        "Logged and routed to Maya Torres (Disbursement Queue). Does not block pre-suit demand preparation; final lien balance confirmed before settlement disbursement.",
    },
  ],
};

export const FOUNDING_GAP_INVENTORY = [
  {
    matterId: "Sample Matter #2048",
    owner: "Kate Mercer · Maya Torres",
    providersAudited: "5 known providers",
    gapFound:
      "Alder Creek sent a bare balance summary without CPT codes; Lindenwood Regional ED chart and UB-04 missing; Briarwood PT 07/19 visit lacks a signed note.",
    day10Status:
      "On hand: EMS & MRI files, 11 PT notes, bare Ortho summary. Requested: itemized Ortho bill, ED chart/UB-04, 07/19 PT note. Gap: bare summary, missing ED file & unsigned visit. Owner: Catena. Next: scheduled provider follow-ups.",
    needsFirmAction: false,
  },
  {
    matterId: "Sample Matter #1982",
    owner: "Kate Mercer · Maya Torres",
    providersAudited: "5 known providers",
    gapFound:
      "Cedar Ridge Hospital ED sent clinical notes without a UB-04 facility bill; Summit Interventional Pain Clinic logged 3 silent portal denials.",
    day10Status:
      "On hand: ED clinical chart & 3 provider packets. Requested: ED UB-04 facility bill & corrected HIPAA auth for pain clinic. Gap: missing facility bill & silent denials. Owner: Catena (auth check with Maya Torres). Next: billing follow-up & auth resubmission.",
    needsFirmAction: false,
  },
  {
    matterId: "Sample Matter #2012",
    owner: "Kate Mercer · Maya Torres",
    providersAudited: "3 known providers",
    gapFound:
      "Aldervale PT ledger lists 4 August visits without signed notes; cutoff election pending for counsel.",
    day10Status:
      "On hand: 14 PT notes & bills through July 31. Requested: 4 signed August PT notes. Gap: unsigned August visits & cutoff election. Owner: Kate Mercer (cutoff) · Catena (note follow-up). Next: awaiting counsel direction.",
    needsFirmAction: true,
  },
  {
    matterId: "Sample Matter #1894",
    owner: "Maya Torres, Paralegal",
    providersAudited: "4 known providers",
    gapFound:
      "Cinderbrook Neurology quoted a full-chart prepayment above firm policy; accident-date subset option identified with prior lumbar records on file.",
    day10Status:
      "On hand: prior lumbar records & 3 provider files. Requested: neurology fee quote confirmed (subset vs. full chart). Gap: prepayment approval above firm limit. Owner: Maya Torres. Next: routed in Morning Glance; request sends on approval.",
    needsFirmAction: true,
  },
  {
    matterId: "Sample Matter #2104",
    owner: "Kate Mercer · Maya Torres",
    providersAudited: "5 known providers",
    gapFound:
      "Mid-case staffing transition left an 18-day unverified gap in Pinehurst Chiropractic care and UM policy files split across threads.",
    day10Status:
      "On hand: Urgent Care discharge & partial UM threads. Requested: full Urgent Care chart/bill, chiro records & written client check-in. Gap: unverified 18-day treatment gap & split UM file. Owner: Catena. Next: check-in sent; provider follow-ups open.",
    needsFirmAction: false,
  },
];

export interface HiringCatenaFile {
  id: string;
  code: string;
  title: string;
  whatCameUp: string;
  whatHappensNext: string;
  ownerLabel: "Catena";
  statusTag: string;
  cardStage: string;
  detailHeading: string;
  detailSummary: string;
  detailBullets: readonly string[];
  laterUpdateNote?: string;
  isNewHireSpotlight?: boolean;
  newHireView?: {
    heading: string;
    badge: string;
    whatChanged: string;
    completed: string;
    stillOpen: string;
    nextAction: string;
    nextOwner: string;
  };
}

export interface HiringFirmDecisionFile {
  id: string;
  code: string;
  decisionId: "elena" | "drew";
  whatCameUp: string;
  whatHappensNext: string;
  ownerLabel: "Firm paralegal" | "Firm attorney";
  cardStage: string;
}

export const HIRING_FIVE_FILES = {
  caption: "Simulated example · 7–10 days after Catena admits the matters",
  catenaFiles: [
    {
      id: "hiring-2048",
      code: "#2048",
      title: "Sample Matter #2048 · Interim Draft Stage",
      whatCameUp:
        "The hospital chart and facility bill are outstanding. A $220 physical therapy visit lacks a signed note.",
      whatHappensNext:
        "Catena escalated the hospital request and kept the $220 out of the verified total.",
      ownerLabel: "Catena" as const,
      statusTag: "Catena handling",
      cardStage: "Catena",
      detailHeading: "Matter #2048 · Simulated interim status (August 10)",
      detailSummary:
        "Four providers are reconciled to signed records ($9,640.00 verified interim specials). The $220.00 July 19 physical therapy visit is held separately while Catena pursues the missing signed note, and emergency department retrieval remains active.",
      detailBullets: [
        "Interim verified specials: $9,640.00 across four reconciled providers.",
        "Separate held charge: $220.00 physical therapy visit (07/19) excluded pending signed daily note.",
        "Active escalation: Lindenwood Regional emergency department chart and facility bill ($0.00 interim).",
      ],
      laterUpdateNote:
        "Later update (August 28): Hospital escalation returned the $3,420.00 facility bill, bringing verified specials from $9,640.00 to $13,060.00. The $220.00 held charge remained separate.",
    },
    {
      id: "hiring-1982",
      code: "#1982",
      title: "Sample Matter #1982 · Provider Follow-Up",
      whatCameUp:
        "The hospital sent records without an itemized facility bill. A pain clinic's portal showed three denials.",
      whatHappensNext:
        "Catena sent correction requests and is tracking both responses.",
      ownerLabel: "Catena" as const,
      statusTag: "Catena handling",
      cardStage: "Catena",
      detailHeading: "Matter #1982 · Simulated follow-up status",
      detailSummary:
        "Baseline review caught a partial hospital production and three quiet portal rejections before the file moved toward demand.",
      detailBullets: [
        "Cedar Ridge Hospital ED: Clinical chart received without itemized facility billing; billing request dispatched.",
        "Summit Interventional Pain Clinic: Three portal denials flagged for corrected authorization follow-through.",
        "Owner: Catena tracks both provider queues and updates the folder as verified documents arrive.",
      ],
    },
    {
      id: "hiring-2104",
      code: "#2104",
      title: "Sample Matter #2104 · New-Hire Continuity View",
      whatCameUp:
        "A staffing change left an 18-day gap in the treatment history and policy documents across separate threads.",
      whatHappensNext:
        "Catena brought the records together and started a treatment check-in.",
      ownerLabel: "Catena" as const,
      statusTag: "Catena handling",
      cardStage: "Catena",
      detailHeading: "Matter #2104 · Simulated status update",
      detailSummary:
        "Continuity update showing what a newly hired paralegal sees on Day 1 while Catena keeps working the open items.",
      detailBullets: [
        "Scattered records and uninsured motorist policy documents consolidated in one place.",
        "Treatment check-in active to clarify the 18-day gap.",
      ],
      isNewHireSpotlight: true,
      newHireView: {
        heading: "Your new paralegal starts Monday. Where does this file stand?",
        badge: "Matter #2104 · Simulated status update",
        whatChanged:
          "A paralegal transition left an 18-day gap in the treatment history. The uninsured motorist policy documents were split across several threads.",
        completed:
          "Collected the scattered records in one place and started a treatment check-in.",
        stillOpen:
          "The gap in the treatment history needs clarification.",
        nextAction:
          "Catena tracks the check-in. If the client asks a question or a call is needed, your team handles it.",
        nextOwner: "Catena (client calls or questions route to your team)",
      },
    },
  ] as readonly HiringCatenaFile[],
  firmDecisionFiles: [
    {
      id: "hiring-1894",
      code: "#1894",
      decisionId: "elena" as const,
      whatCameUp:
        "Neurology quoted $380 for the full chart. Records from the accident date forward cost $65.",
      whatHappensNext:
        "Choose which records to request under the firm's policy.",
      ownerLabel: "Firm paralegal" as const,
      cardStage: "Paralegal",
    },
    {
      id: "hiring-2012",
      code: "#2012",
      decisionId: "drew" as const,
      whatCameUp:
        "Four August visits followed the 14 verified through July 31. A signed note is pending.",
      whatHappensNext:
        "Decide whether to wait or draft using the July 31 cutoff.",
      ownerLabel: "Firm attorney" as const,
      cardStage: "Attorney",
    },
  ] as readonly HiringFirmDecisionFile[],
};

export const HIRING_CARD_FILES = [
  ...HIRING_FIVE_FILES.catenaFiles.map((file) => ({
    code: file.code,
    stage: file.cardStage,
    tone: "indigo" as const,
  })),
  ...HIRING_FIVE_FILES.firmDecisionFiles.map((file) => ({
    code: file.code,
    stage: file.cardStage,
    tone: "coral" as const,
  })),
] as const;

export const MATTER_2048_LIFECYCLE = [
  {
    id: "intake",
    stepNumber: "01",
    title: "Case Assessment",
    laneLabel: "Optional upstream",
    laneTone: "neutral" as const,
    description:
      "Crash reports, coverage checks, draft limitation dates and intake readiness. Claim opening and letters of representation are included in the standard engagement.",
    cardHeadline: "Intake readiness staged for attorney review",
    fromNode: {
      meta: "04/09 · 17:18 EDT",
      title: "Redwood Valley EMS & collision intake logged",
      detail:
        "Intersection rear-end collision and Lindenwood Regional ED transport (17:42 EDT) logged on date of loss.",
    },
    toNode: {
      meta: "04/10 · 09:10 EDT",
      title: "Coverage & draft limitation dates staged",
      detail:
        "Routed to Kate Mercer for case acceptance; claim opening and letters of representation proceed on standard engagement.",
      tone: "verified" as const,
    },
  },
  {
    id: "treatment",
    stepNumber: "02",
    title: "Treatment Continuity",
    laneLabel: "Core pre-lit lane",
    laneTone: "verified" as const,
    description:
      "Firm-configured zero-PHI SMS/email check-ins open encrypted dynamic forms to track attendance. Check-ins pause immediately when a client asks a question, and your staff get a call brief. If a client goes quiet, reminders continue until the limits in your Firm Policy Card, which set the number of missed check-ins and the days of silence. Then your staff get a call brief.",
    cardHeadline: "Active care tracked without calling your client",
    fromNode: {
      meta: "05/10 to 07/28",
      title: "11 Briarwood PT visits confirmed via encrypted form",
      detail: "Attendance dates logged cleanly into Sample Matter #2048.",
    },
    toNode: {
      meta: "Escalation & Call Brief",
      title: "Automation paused; brief routed to Maya Torres",
      detail:
        "Free-text medical question paused automation immediately; your staff placed the personal call.",
      tone: "alert" as const,
    },
  },
  {
    id: "audit",
    stepNumber: "03",
    title: "Record & Itemized-Bill Audit",
    laneLabel: "Core pre-lit lane",
    laneTone: "verified" as const,
    description:
      "Follow-ups reject one-line balance summaries, reconcile itemized billing lines against signed clinical notes, strip non-clinical fees, and isolate missing-note or missing-facility exceptions.",
    cardHeadline: "Bare balance summaries rejected before counting a dollar",
    fromNode: {
      meta: "08/02 · Audit Rejection",
      title: "Alder Creek $4,200.00 summary #BS-401 rejected",
      detail:
        "Marked complete without CPT/DOS itemization; 06/18 $75.00 PT admin fee stripped and 07/19 $220.00 visit flagged 08/05.",
    },
    toNode: {
      meta: "08/10 Interim · $9,640 Verified",
      title: "14-line Extract (Ex. B-B1) verified · $220.00 held out",
      detail:
        "Secured CPT 99204, 99214, 64493, +64494, J3301 x 4, and L0625 lines; ED retrieval continues with release hold.",
      tone: "verified" as const,
    },
  },
  {
    id: "demand",
    stepNumber: "04",
    title: "Attorney-Ready Demand Package",
    laneLabel: "Core pre-lit lane",
    laneTone: "verified" as const,
    description:
      "Complete draft demand letter in your firm's format with page-cited chronology, visual treatment timeline, reconciled specials, indexed exhibits, and explicit gaps list (or clean reconciled packet for your own drafting tool).",
    cardHeadline: "Outward draft arrives clean of internal audit notes",
    fromNode: {
      meta: "08/10 Interim -> 08/28 Final",
      title: "Mercer & Thorne format + August 27 Lindenwood ED recovery",
      detail:
        "Aug 25 HIM escalation unlocked $3,420.00 Ex. E-B1 on Aug 27, lifting verified specials from $9,640.00 to $13,060.00.",
    },
    toNode: {
      meta: "Final Handoff · $13,060.00",
      title: "08/20 Policy closure on $220.00 · Draft ready for valuation",
      detail:
        "Demand figure field held exclusively for licensed attorney setting; neither arrival nor date clears release.",
      tone: "verified" as const,
    },
  },
  {
    id: "settlement",
    stepNumber: "05",
    title: "Valuation, Negotiation & Settlement",
    laneLabel: "Firm attorney only",
    laneTone: "boundary" as const,
    description:
      "Where Catena deliberately stops. Your attorney sets the demand figure, makes final edits, approves sending, negotiates with carriers, and resolves subrogation liens and settlement.",
    cardHeadline: "Advocacy and settlement stay with your firm",
    fromNode: {
      meta: "Handover Accepted",
      title: "Reviewed by Kate Mercer, Attorney",
      detail:
        "Optional override on closed Gap 01 ($220.00) and disbursement lien follow-up remain with firm owners.",
    },
    toNode: {
      meta: "Exclusively Firm-Owned",
      title: "Demand figure, sending, negotiation & settlement",
      detail:
        "All legal evaluation and carrier advocacy remain solely inside your firm.",
      tone: "neutral" as const,
    },
  },
];

export const BRIEF_SCENARIOS = [
  {
    id: "stall",
    tabLabel: "Billing audit (#2048)",
    matterId: "Sample Matter #2048",
    caseType: "MVA Bodily Injury (Aug 10 Interim)",
    matterOwner: "Kate Mercer · Maya Torres",
    readinessState:
      "$9,935 raw \u2192 $9,860 clinical \u2192 $9,640 verified ($220 held out · ED pending)",
    summary:
      "August 10 interim state while Lindenwood ED retrieval is active: Catena rejected Alder Creek balance summary #BS-401, stripped a $75.00 PT admin fee, and held out a $220.00 July 19 visit lacking a signed SOAP note.",
    checks: [
      {
        provider: "Alder Creek Orthopedics",
        initial: "One-line Balance Summary #BS-401 ($4,200.00, 08/02)",
        action:
          "Rejected 08/04; secured 14-line itemized extract 08/06 (99204, 99214, 64493, +64494, J3301 x 4, L0625)",
        result: "Verified ($4,200.00 · Ex. B-B1)",
      },
      {
        provider: "Clearview Spine Imaging",
        initial: "05/03 Lumbar MRI (72148 TC+26) ordered 04/12",
        action:
          "Matched technical and radiologist read against Alder Creek referral",
        result: "Verified ($1,840.00 · Ex. C-R1 / C-B1)",
      },
      {
        provider: "Briarwood Physical Therapy",
        initial: "$2,715.00 raw ledger (06/18 $75 admin + 12 visits)",
        action:
          "Stripped $75 admin ($2,640 clinical); 11 SOAP visits verified; 07/19 #BV-07 ($220) opened 08/05 and held out Aug 10 (closed 08/20 under Firm Policy Card)",
        result: "$2,420.00 verified · $220.00 held out",
      },
      {
        provider: "Lindenwood Regional Medical Center ED",
        initial: "04/09 emergency chart & facility UB-04 outstanding",
        action:
          "Re-auth 05/20, supervisor escalation 07/29; Aug 28 PDF closes $3,420.00 Ex. E-B1 (+08/27 clearance)",
        result: "$0.00 Aug 10 interim ($3,420.00 Aug 28)",
      },
    ],
  },
  {
    id: "defined",
    tabLabel: "Vendor gaps (#1982)",
    matterId: "Sample Matter #1982",
    caseType: "Commercial Rear-End",
    matterOwner: "Kate Mercer · Maya Torres",
    readinessState: "Verified Baseline \u2192 Demand Ready",
    summary:
      "Companion simulated file submitted in a five-matter founding batch where the prior retrieval vendor closed requests on partial clinical returns.",
    checks: [
      {
        provider: "Cedar Ridge Hospital ED",
        initial: "Clinical records only (no UB-04 facility bill)",
        action: "Isolated billing department gap on Day 8 Inventory",
        result: "Verified ($6,410.00 · UB-04 pp. 1 to 3)",
      },
      {
        provider: "Summit Interventional Pain Clinic",
        initial: "3 silent denials on portal",
        action:
          "Resolved HIPAA authorization deficiency with firm paralegal",
        result: "Verified ($3,190.00 · Itemized Extract p. 8)",
      },
      {
        provider: "Willowbend Rehabilitation",
        initial: "Duplicate bill line detected",
        action: "Flagged $480.00 duplicate modality before adjuster review",
        result: "Cleaned ($2,120.00 · CPT Ledger p. 4)",
      },
    ],
  },
  {
    id: "caseload",
    tabLabel: "Staff turnover (#2104)",
    matterId: "Sample Matter #2104",
    caseType: "Uninsured Motorist ($100k UM)",
    matterOwner: "Kate Mercer · Maya Torres",
    readinessState: "Continuity Preserved \u2192 Staged",
    summary:
      "Companion simulated file that survived mid-case paralegal turnover with an unbroken operating record, documented treatment continuity, and a clean Day 1 handover.",
    checks: [
      {
        provider: "Oakridge Urgent Care",
        initial: "Discharge sheet only; no itemized bill or imaging order",
        action:
          "Retrieved full clinic chart and CMS-1500 bill; linked referral to downstream imaging",
        result: "Verified ($895.00 · Clinic Note p. 2)",
      },
      {
        provider: "Pinehurst Chiropractic & Spine",
        initial: "18-day treatment gap unflagged after paralegal departure",
        action:
          "Missed check-ins reached the Firm Policy Card limit and routed a call brief to staff; firm called client and documented return to care",
        result: "Gap documented before demand",
      },
      {
        provider: "UM Policy & Handover Packet",
        initial:
          "UM declarations and provider receipts scattered in a departed paralegal's inbox",
        action:
          "Consolidated verified bills, policy declarations, and open follow-ups in firm folder format",
        result: "Ready for new hire Day 1",
      },
    ],
  },
];

export interface BriarwoodPtVisit {
  id: string;
  date: string;
  amount: string;
  soap: string;
  result: string;
  kind: "ok" | "admin" | "gap";
}

export interface ReadinessMatrixRow {
  id: string;
  provider: string;
  hipaa: string;
  hipaaTone: "ok" | "corrected";
  notes: string;
  notesTone: "ok" | "corrected" | "gap";
  bill: string;
  billTone: "ok" | "corrected";
  status: string;
  statusAccent?: "coral" | "indigo";
  amount: string;
}

export const MATTER_2048_PROOF = {
  totals: MATTER_2048_TOTALS,
  aug28: MATTER_2048_AUGUST_28_BRIDGE,
  outwardLetter: {
    firmName: "MERCER & THORNE INJURY LAW",
    firmSub:
      "Atlanta, Georgia · Draft Settlement Offer for Counsel Review (O.C.G.A. § 9-11-67.1)",
    matterBadge: "Sample Matter #2048 · Simulated",
    specialsBadge: `${MATTER_2048_TOTALS.verified} Interim Specials`,
    dateLine: "August 10, 2025 (Interim Draft)",
    deliveryMethod:
      "[Counsel to confirm: Certified Mail or Statutory Overnight Delivery, Return Receipt Requested]",
    toLine:
      "Claims Department, Cobalt Ridge Casualty Insurance Company · [Counsel to insert recipient claims address / adjuster name]",
    reLine:
      "Bodily Injury Settlement Offer · Sample Claimant D.R.",
    insuredLine: "Sample Insured M.K.",
    dateOfLoss: "April 9, 2025",
    claimNumber: "CRC-2025-0409-SIM",
    enclosedSpecials: `${MATTER_2048_TOTALS.verified} (Exhibits A-D; Ex. E Pending)`,
    opening:
      "This office represents Sample Claimant D.R. for bodily injuries sustained in the April 9, 2025 rear-end motor vehicle collision caused by your insured, Sample Insured M.K. Enclosed with this interim offer are supporting medical records and itemized billing statements (Exhibits A through D) together with an enclosed Visual Treatment Timeline.",
    sections: [
      {
        heading: "I. Collision, Emergency Transport & Emergency Department Care.",
        body: "On April 9, 2025, at approximately 17:18 EDT, your insured struck the rear of Sample Claimant D.R.'s stationary vehicle at an intersection. Redwood Valley EMS responded to the scene, documented acute cervical pain rated 8/10 with paraspinal tenderness, applied a cervical immobilization collar, and transported Sample Claimant D.R. by ambulance to Lindenwood Regional Medical Center, arriving at 17:42 EDT (Ex. A: $1,180.00). Emergency department facility records and billing from Lindenwood Regional Medical Center (Ex. E: pending hospital production) will be supplemented upon receipt.",
      },
      {
        heading: "II. Orthopedic Evaluation & Objective MRI Findings.",
        body: "On April 12, 2025, Sample Claimant D.R. presented to Alder Creek Orthopedics with persistent neck stiffness and lumbar pain radiating into the lower extremity. Clinical examination documented bilateral positive straight-leg raise testing and paraspinal spasm; four-view cervical and lumbosacral radiographs were obtained, a cervical collar was dispensed, and a lumbar MRI was ordered (Ex. B). On May 3, 2025, an outpatient lumbar MRI without contrast at Clearview Spine Imaging confirmed a focal L4-L5 posterior disc protrusion with mild bilateral neural foraminal narrowing (Ex. C: $1,840.00).",
      },
      {
        heading: "III. Rehabilitative & Interventional Treatment Course.",
        body: "At the May 8, 2025 MRI review, Alder Creek Orthopedics prescribed a flexible lumbar orthosis and referred the claimant for physical therapy. On May 10, 2025, Sample Claimant D.R. completed a moderate-complexity initial evaluation at Briarwood Physical Therapy followed by ten documented rehabilitation sessions through July 28, 2025 (Ex. D: $2,420.00). On June 12, 2025, the orthopedist performed fluoroscopy-guided lumbar facet injections at L4-L5 and L5-S1 with triamcinolone medication, followed by post-injection orthopedic reassessments on June 26 and July 14, 2025. On July 28, 2025, Sample Claimant D.R. was discharged from active orthopedic and physical therapy care with a home exercise program (Ex. B: $4,200.00 total orthopedic care).",
      },
      {
        heading: "IV. Documented Impact & Functional Limitations.",
        body: "As a result of the April 9, 2025 collision, Sample Claimant D.R. required emergency ambulance transport, emergency department workup, nearly four months of orthopedic care and physical therapy supported by objective L4-L5 disc pathology, spinal bracing, and two-level lumbar facet injections. During recovery, the claimant experienced persistent nighttime lumbar stiffness interrupting sleep, could not lift more than twenty pounds or drive longer than thirty minutes without radiating back pain, and missed four workdays following the April 9 collision and the June 12 procedure.",
      },
    ],
    expenseRows: [
      {
        id: "redwood-ems",
        provider: "Redwood Valley EMS",
        exhibit: "Ex. A · Scene Run Sheet (Ex. A-R1) & Itemized Transport Bill (Ex. A-B1)",
        dates: "04/09/2025",
        claimed: "$1,180.00",
      },
      {
        id: "lindenwood-ed",
        provider: "Lindenwood Regional Medical Center ED",
        exhibit:
          "Ex. E · ED Clinical Chart & Facility UB-04 (Retrieval Open · Supplement Pending)",
        dates: "04/09/2025",
        claimed: "Pending",
      },
      {
        id: "alder-creek",
        provider: "Alder Creek Orthopedics",
        exhibit:
          "Ex. B · Clinic & Procedure Notes (Ex. B-N1-N12) & Itemized Extract (Ex. B-B1)",
        dates: "04/12-07/28/2025",
        claimed: "$4,200.00",
      },
      {
        id: "clearview-imaging",
        provider: "Clearview Spine Imaging",
        exhibit:
          "Ex. C · Lumbar MRI Report (Ex. C-R1) & Itemized Imaging Bill (Ex. C-B1)",
        dates: "05/03/2025",
        claimed: "$1,840.00",
      },
      {
        id: "briarwood-pt",
        provider: "Briarwood Physical Therapy",
        exhibit:
          "Ex. D · 11 Signed Daily SOAP Notes (Ex. D-S1-S11) & CPT Visit Ledger (Ex. D-B1)",
        dates: "05/10-07/28/2025",
        claimed: "$2,420.00",
      },
    ],
    reservationFootnote:
      "Sample Claimant D.R. expressly reserves the right to supplement this submission if additional accident-related records or billing statements are received.",
    statutoryStateNote:
      "Georgia example; your draft follows your firm's template and state. Each statutory material term below is bracketed for counsel to complete, select, or confirm before signature and service.",
    statutoryElements: [
      {
        element: "1. Monetary Payment Amount",
        term: "[Counsel to insert exact monetary settlement amount requested]",
      },
      {
        element: "2. Acceptance Deadline (Receipt-Based)",
        term: "[Counsel to insert acceptance date, not less than 30 days from recipient's receipt of this offer]",
      },
      {
        element: "3. Party or Parties Released",
        term: "[Counsel to specify each party to be released, e.g., Sample Insured M.K. and any additional named releasees]",
      },
      {
        element: "4. Release Type & Itemized Terms",
        term: "[Counsel to select full or limited release and specify itemized release terms for each releasee]",
      },
      {
        element: "5. Claims Released",
        term: "[Counsel to specify exact claims released, e.g., bodily injury claims arising from the April 9, 2025 collision]",
      },
      {
        element: "6. Payment Delivery Date (Receipt-Based)",
        term: "[Counsel to insert payment delivery date, not less than 40 days from recipient's receipt of this offer]",
      },
      {
        element: "7. Sworn Coverage Disclosure (or Waiver)",
        term: "[Counsel to insert due date for sworn statement under oath confirming full disclosure of all liability, casualty, and excess/umbrella coverage, or specify waiver]",
      },
      {
        element: "8. Written Acceptance Contact Details",
        term: "[Counsel to insert recipient name, physical mailing address, and email for written acceptance]",
      },
    ],
    signatureName: "Kate Mercer, Esq. · Managing Trial Attorney",
    signatureFirm:
      "Mercer & Thorne Injury Law (Atlanta, Georgia · Simulated Firm Format)",
    signatureBracket: "[Counsel contact address, phone, email, and Georgia Bar No.]",
    counselReviewBox: {
      heading: "DRAFT FOR COUNSEL REVIEW",
      detail:
        "Not signed or authorized for release. Attorney sets demand figure, selects statutory release terms, confirms delivery method, and authorizes sending.",
    },
  },
  drawerChronology: [
    {
      id: "d-0409-ems",
      date: "04/09",
      title: "Redwood Valley EMS (Ex. A-B1)",
      detail:
        "Rear-end collision response, 8/10 cervical pain, collar placed, ED transport.",
      amount: "$1,180",
      internalOnly: false,
    },
    {
      id: "d-0409-ed",
      date: "04/09",
      title: "Internal audit note · Lindenwood Regional ED (Ex. E)",
      detail:
        "ED chart and UB-04 retrieval open on Aug 10 ($0.00 interim; HIM escalation active).",
      amount: "Open",
      internalOnly: true,
    },
    {
      id: "d-0412-ortho",
      date: "04/12",
      title: "Alder Creek Orthopedics (Ex. B-B1)",
      detail: "Initial orthopedic evaluation, radiographs, bracing (CPT 99204).",
      amount: "$2,175 cum.",
      internalOnly: false,
    },
    {
      id: "d-0503-mri",
      date: "05/03",
      title: "Clearview Spine Imaging (Ex. C-R1 / C-B1)",
      detail: "Lumbar MRI confirming focal L4-L5 posterior disc protrusion.",
      amount: "$4,015 cum.",
      internalOnly: false,
    },
    {
      id: "d-0612-facet",
      date: "06/12",
      title: "Alder Creek Orthopedics (Ex. B-B1)",
      detail:
        "Fluoroscopy-guided L4-L5 and L5-S1 facet joint injections (CPT 64493/+64494/J3301).",
      amount: "$7,665 cum.",
      internalOnly: false,
    },
    {
      id: "d-0618-admin",
      date: "06/18",
      title: "Internal audit note · Briarwood PT (ADMIN-NS)",
      detail: "$75.00 missed-visit admin fee stripped before clinical totals.",
      amount: "Excluded",
      internalOnly: true,
    },
    {
      id: "d-0719-bv07",
      date: "07/19",
      title: "Internal audit note · Briarwood PT (#BV-07)",
      detail:
        "$220.00 (CPT 97110 x 2) held out on Aug 10 while missing signed SOAP note chase stays open.",
      amount: "Held out",
      internalOnly: true,
    },
    {
      id: "d-0728-discharge",
      date: "07/28",
      title: "Pre-suit discharge verified (Aug 10 Interim)",
      detail:
        "Four providers reconciled across signed clinical records; Lindenwood ED retrieval continues.",
      amount: "$9,640 cum.",
      internalOnly: false,
    },
  ],
  bridgeSteps: [
    {
      label: "Raw received",
      amount: MATTER_2048_TOTALS.raw,
      sub: "4 provider bills",
      tone: "default" as const,
    },
    {
      label: "Admin excluded",
      amount: `-${MATTER_2048_TOTALS.adminExcl}`,
      sub: "06/18 PT no-show",
      tone: "default" as const,
    },
    {
      label: "Clinical billed",
      amount: MATTER_2048_TOTALS.billed,
      sub: "Clinical charges",
      tone: "default" as const,
    },
    {
      label: "Held #BV-07",
      amount: `-${MATTER_2048_TOTALS.pending}`,
      sub: "07/19 no SOAP",
      tone: "coral" as const,
    },
    {
      label: "Aug 10 verified",
      amount: MATTER_2048_TOTALS.verified,
      sub: "Note & bill matched",
      tone: "teal" as const,
    },
  ],
  readinessMatrix: [
    {
      id: "redwood-ems",
      provider: "Redwood Valley EMS (Ex. A)",
      hipaa: "Cleared",
      hipaaTone: "ok",
      notes: "Ex. A-R1",
      notesTone: "ok",
      bill: "Ex. A-B1",
      billTone: "ok",
      status: "100% Match",
      amount: "$1,180.00",
    },
    {
      id: "ex-b-b1",
      provider: "Alder Creek Ortho (Ex. B)",
      hipaa: "Cleared",
      hipaaTone: "ok",
      notes: "Ex. B-N1-N12",
      notesTone: "ok",
      bill: "Ex. B-B1 08/06",
      billTone: "corrected",
      status: "14 Lines 08/07",
      amount: "$4,200.00",
    },
    {
      id: "clearview-imaging",
      provider: "Clearview Spine Imaging (Ex. C)",
      hipaa: "Cleared",
      hipaaTone: "ok",
      notes: "Ex. C-R1 MRI",
      notesTone: "ok",
      bill: "Ex. C-B1",
      billTone: "ok",
      status: "Order Matched",
      amount: "$1,840.00",
    },
    {
      id: "briarwood-pt",
      provider: "Briarwood PT (Ex. D)",
      hipaa: "Cleared",
      hipaaTone: "ok",
      notes: "11/12 (S1-S11)",
      notesTone: "gap",
      bill: "Ex. D-B1 (13)",
      billTone: "ok",
      status: "-$75 / -$220",
      statusAccent: "coral",
      amount: "$2,420.00",
    },
    {
      id: "lindenwood-ed",
      provider: "Lindenwood Regional ED (Ex. E)",
      hipaa: "Re-Auth 05/20",
      hipaaTone: "corrected",
      notes: "HIM open",
      notesTone: "corrected",
      bill: "UB-04 open",
      billTone: "corrected",
      status: "Pending Aug 10",
      statusAccent: "indigo",
      amount: "$0.00",
    },
  ] as ReadinessMatrixRow[],
  briarwoodPtStrip: [
    { id: "pt-0510", date: "05/10", amount: "$220", soap: "S1", result: "OK", kind: "ok" },
    { id: "pt-0515", date: "05/15", amount: "$220", soap: "S2", result: "OK", kind: "ok" },
    { id: "pt-0522", date: "05/22", amount: "$220", soap: "S3", result: "OK", kind: "ok" },
    { id: "pt-0529", date: "05/29", amount: "$220", soap: "S4", result: "OK", kind: "ok" },
    { id: "pt-0605", date: "06/05", amount: "$220", soap: "S5", result: "OK", kind: "ok" },
    { id: "pt-0611", date: "06/11", amount: "$220", soap: "S6", result: "OK", kind: "ok" },
    { id: "pt-0618", date: "06/18", amount: "$75*", soap: "-", result: "ADM", kind: "admin" },
    { id: "pt-0624", date: "06/24", amount: "$220", soap: "S7", result: "OK", kind: "ok" },
    { id: "pt-0701", date: "07/01", amount: "$220", soap: "S8", result: "OK", kind: "ok" },
    { id: "pt-0708", date: "07/08", amount: "$220", soap: "S9", result: "OK", kind: "ok" },
    { id: "pt-0714", date: "07/14", amount: "$220", soap: "S10", result: "OK", kind: "ok" },
    { id: "pt-col-0719", date: "07/19", amount: "$220", soap: "NONE", result: "HELD", kind: "gap" },
    { id: "pt-0728", date: "07/28", amount: "$220", soap: "S11", result: "OK", kind: "ok" },
  ] as BriarwoodPtVisit[],
  scopeBoundaries: {
    firmPolicyCardDefinition:
      "Firm Policy Card: your firm's written operating rules, signed before File 1 moves, setting prepayment thresholds, check-in cadence, undocumented-charge exclusions, and escalation triggers.",
    governanceNote:
      "Catena charges flat service fees and takes no share of legal fees. Your attorney reviews and approves every AI-assisted draft before anything is sent. Governance and bar-ethics details are at catenaos.com/security.",
    rows: [
      {
        fn: "Provider retrieval & stack ownership",
        catena:
          "Portal checks, provider follow-ups, bare-summary rejections, and provider deficiency escalations.",
        firm: "Case management system ownership, retrieval vendor selection, and prepayment approvals above your firm threshold.",
      },
      {
        fn: "Itemized billing reconciliation",
        catena:
          "Cross-checks CMS-1500 and UB-04 codes against signed visit notes, applies your Firm Policy Card to undocumented charges, and flags exceptions.",
        firm: "Sets the inclusion policy rules, overrides any exclusion, and finalizes disputed medical specials.",
      },
      {
        fn: "Client treatment continuity",
        catena:
          "Sends written SMS/email check-ins under your firm's name (never phone calls, with no medical or provider details in the message) linking to a secure web form to confirm recent visits. Check-ins pause immediately when a client asks a question, and your staff get a call brief. If a client goes quiet, reminders continue until the limits in your Firm Policy Card, which set the number of missed check-ins and the days of silence. Then your staff get a call brief.",
        firm: "Every client phone call, client question, and follow-up call after your Firm Policy Card limits are reached.",
      },
      {
        fn: "Demand package preparation",
        catena:
          "Prepares complete draft demand letter (page-cited chronology, reconciled specials, exhibits, and gaps) in your firm's format, or an evidence packet ready for your own drafting tool.",
        firm: "Medical and legal evaluation, settlement demand figure, statutory offer terms, final edits, and authorization to send.",
      },
      {
        fn: "Valuation, liens & settlement",
        catena:
          "Catena stops at accepted handover under the five-matter engagement.",
        firm: "Exclusively firm-owned: legal advice, demand valuation, sending the demand, insurer negotiation, releases, lien resolution, and control of funds. The client decides whether to settle.",
      },
    ],
  },
};

export interface ClaimTraceJump {
  label: string;
  tab: "specials" | "exhibits";
  targetId: string;
  contextLabel: string;
}

export interface ClaimTraceEntry {
  id: "briarwood-pt" | "alder-facet-0612";
  pill: string;
  label: string;
  draftLocation: string;
  exactQuote: string;
  quoteNote?: string;
  providerEvidence: {
    heading: string;
    summary: string;
    rows: readonly {
      sourceId: string;
      detail: string;
      amount: string;
      tone?: "ok" | "admin" | "gap";
    }[];
  };
  catenaAnalysis: {
    heading: string;
    mathLine: string;
    interimStatus: string;
    laterStatus: string;
    firmFollowUp: string;
  };
  jumps: readonly ClaimTraceJump[];
}

export const MATTER_2048_CLAIM_TRACES: readonly ClaimTraceEntry[] = [
  {
    id: "briarwood-pt",
    pill: "Ex. D · $2,420.00",
    label: "Briarwood Physical Therapy (11 verified visits)",
    draftLocation: "Aug 10 Interim Draft · Section III",
    exactQuote:
      "On May 10, 2025, Sample Claimant D.R. completed a moderate-complexity initial evaluation at Briarwood Physical Therapy followed by ten documented rehabilitation sessions through July 28, 2025 (Ex. D: $2,420.00).",
    providerEvidence: {
      heading: "Provider evidence · Ex. D-B1 & Ex. D-S1 through D-S11",
      summary:
        "13 ledger entries totaling $2,715.00 raw submitted (12 billed visits plus 1 administrative fee).",
      rows: [
        {
          sourceId: "Ex. D-S1 to D-S11",
          detail:
            "11 signed daily SOAP notes verified (May 10 evaluation + 10 sessions through Jul 28)",
          amount: "$2,420.00",
          tone: "ok",
        },
        {
          sourceId: "06/18 · ADMIN-NS",
          detail:
            "Missed-appointment administrative fee on Ex. D-B1 (no clinical visit)",
          amount: "$75.00",
          tone: "admin",
        },
        {
          sourceId: "07/19 · #BV-07",
          detail:
            "CPT 97110 x 2 billed on Ex. D-B1 with no signed daily SOAP note in inventory",
          amount: "$220.00",
          tone: "gap",
        },
      ],
    },
    catenaAnalysis: {
      heading: "Catena audit analysis · Internal only (not in outward draft)",
      mathLine:
        "$2,715.00 submitted less June 18 $75.00 administrative fee and July 19 $220.00 unsupported charge = $2,420.00 verified across 11 visits.",
      interimStatus:
        "Aug 10 interim (this web draft): #BV-07 ($220.00) is held out while the August 5 missing-note request remains open.",
      laterStatus:
        "Aug 28 handoff (10-page PDF): After follow-ups through August 19, the exclusion closed August 20 under firm policy.",
      firmFollowUp:
        "The combined $295.00 ($75.00 + $220.00) remains routed to Maya Torres for firm follow-up. Exclusion does not imply the provider balance was forgiven or establish client debt.",
    },
    jumps: [
      {
        label: "Inspect Ex. D in Specials",
        tab: "specials",
        targetId: "briarwood-pt",
        contextLabel: "Ex. D · Briarwood PT reconciliation row",
      },
      {
        label: "Inspect #BV-07 in Gaps",
        tab: "exhibits",
        targetId: "gap-bv07",
        contextLabel: "Gap 01 · Briarwood PT 13-entry strip",
      },
    ],
  },
  {
    id: "alder-facet-0612",
    pill: "Ex. B-N8–N9 · $1,315.00 subtotal",
    label: "June 12 Lumbar Facet Procedure (procedure-date subtotal)",
    draftLocation: "Aug 10 Interim Draft · Section III",
    exactQuote:
      "On June 12, 2025, the orthopedist performed fluoroscopy-guided lumbar facet injections at L4-L5 and L5-S1 with triamcinolone medication",
    quoteNote:
      "$1,315.00 covers the June 12 procedure date only, not the full $4,200.00 orthopedic course.",
    providerEvidence: {
      heading: "Provider evidence · Ex. B-N8, Ex. B-N9 & Ex. B-B1 (#09 to #11)",
      summary:
        "3 itemized lines on Ex. B-B1 (of 14 total lines across the $4,200.00 orthopedic course) matched to procedure and medication notes.",
      rows: [
        {
          sourceId: "Ex. B-N8 · 64493 / +64494",
          detail:
            "Two-level fluoroscopy-guided lumbar facet injections: L4-L5 ($840.00) and L5-S1 ($380.00)",
          amount: "$1,220.00",
          tone: "ok",
        },
        {
          sourceId: "Ex. B-N9 · J3301 x 4",
          detail: "Triamcinolone acetonide medication log (40 mg across 4 units)",
          amount: "$95.00",
          tone: "ok",
        },
        {
          sourceId: "06/12 Subtotal (3 of 14 lines)",
          detail: "June 12 procedure-date subtotal inside Ex. B-B1 ($4,200.00 full course)",
          amount: "$1,315.00",
          tone: "ok",
        },
      ],
    },
    catenaAnalysis: {
      heading: "Catena audit analysis · Internal only (not in outward draft)",
      mathLine:
        "Ex. B-B1 lines #09 to #11 ($840 + $380 + $95 = $1,315.00) reconcile cleanly to Ex. B-N8 (two levels) and Ex. B-N9 (medication) after bare balance summary #BS-401 was replaced on August 6.",
      interimStatus:
        "Aug 10 interim (this web draft): Billing and procedure documentation match on date, levels, codes, and the $1,315.00 subtotal.",
      laterStatus:
        "Pending clinical review: Billing-to-note reconciliation does not establish medical necessity or confirm clinical indication.",
      firmFollowUp:
        "Outward draft keeps neutral procedure wording pending clinical review. Counsel and treating clinicians retain all legal and clinical evaluation.",
    },
    jumps: [
      {
        label: "Inspect Ex. B in Specials",
        tab: "specials",
        targetId: "ex-b-b1",
        contextLabel: "Ex. B · Alder Creek Orthopedics reconciliation row",
      },
    ],
  },
];
