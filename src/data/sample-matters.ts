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
  totalPreSuitCases: "200 pre-suit cases",
  dateLabel: "Monday, October 5, 7:02 AM",
  syncLabel: "Synced with your case system",
  footerHealth: "All 200 matters current",
  summaryBands: [
    {
      id: "ready",
      tone: "emerald",
      status: "Ready for demand",
      amount: "$412,840",
      count: "38 cases",
      detail: "All clinical records and itemized bills reconciled against visits.",
    },
    {
      id: "chasing",
      tone: "neutral",
      status: "Catena is chasing",
      amount: "$1,486,320",
      count: "160 cases",
      detail:
        "Scheduled follow-ups and retrieval running. No staff action needed today.",
    },
  ],
  decisions: [
    {
      id: "elena",
      matterCode: "Sample Matter #1894",
      headline: "Elena · Cinderbrook Neurology Group",
      owner: "Maya Torres, Paralegal",
      roleClass: "Paralegal call",
      summary:
        "Cinderbrook billed $380.00 for the full historical chart instead of accident-date forward ($65.00).",
      decisionPrompt:
        "Authorize $65.00 accident-date forward request or approve $380.00 full chart?",
      proofCitation: "Cinderbrook Fee Notice · p. 1",
      proofExcerpt:
        "Invoice #CN-8821 requests $380.00 prepay for complete neurology chart (2019 to present). Prior lumbar records already held from primary care. Accident-date forward subset requires $65.00 statutory fee.",
      options: [
        {
          id: "elena-opt-a",
          label: "Request accident-date forward ($65.00)",
          outcome:
            "Dispatched updated narrow request to Cinderbrook; saved $315.00 in pass-through copy cost and synced note to firm CMS.",
        },
        {
          id: "elena-opt-b",
          label: "Approve full chart ($380.00)",
          outcome:
            "Approved full-chart invoice for pass-through billing and logged authorization in firm CMS.",
        },
      ],
    },
    {
      id: "drew",
      matterCode: "Sample Matter #2012",
      headline: "Drew · Aldervale Physical Therapy",
      owner: "Kate Mercer, Attorney",
      roleClass: "Attorney boundary",
      summary:
        "Treatment cutoff: start drafting on $2,583.64 verified through July 31, or hold demand to pursue 4 August visits.",
      decisionPrompt:
        "Proceed with demand on verified July 31 specials or hold for August PT notes?",
      proofCitation: "Aldervale PT Ledger · p. 9 / Intake Note p. 3",
      proofExcerpt:
        "Verified CMS-1500 ledger covers 14 visits through July 31 ($2,583.64). Provider portal indicates 4 additional August attendances with lumbar exacerbation note pending signature.",
      options: [
        {
          id: "drew-opt-a",
          label: "Hold demand and chase 4 August visits",
          outcome:
            "Paused demand staging; issued targeted supplemental request for August PT notes and updated timeline in firm CMS.",
        },
        {
          id: "drew-opt-b",
          label: "Draft demand on July 31 cutoff ($2,583.64)",
          outcome:
            "Locked specials ledger at July 31 verified cutoff and advanced Sample Matter #2012 to demand drafting.",
        },
      ],
    },
  ],
};

export interface MatterLineItem {
  id: string;
  provider: string;
  codes: string;
  billedCents: number;
  verifiedCents: number;
  pendingCents: number;
  citation: string;
  status: string;
  excerptTitle: string;
  excerptBody: string;
  supportingBill: {
    formType: string;
    serviceWindow: string;
    billedLines: string;
    auditStamp: string;
  };
  amount: string;
  verifiedAmount: string;
  pendingAmount: string;
}

const MATTER_2048_LINE_ITEMS: MatterLineItem[] = [
  {
    id: "grady",
    provider: "Grady EMS",
    codes: "Rev 0540 / 0545 (ALS Emergency)",
    billedCents: 118000,
    verifiedCents: 118000,
    pendingCents: 0,
    citation: "UB-04 p. 2",
    status: "Verified itemized",
    excerptTitle: "Grady Emergency Medical Services UB-04 · Page 2",
    excerptBody:
      "Scene response run sheet matched to date of loss (04/09). Revenue codes 0540 and 0545 verified against hospital ED arrival timestamp (17:42 EDT).",
    supportingBill: {
      formType: "UB-04 Institutional Bill (Page 2)",
      serviceWindow: "04/09 (Date of Loss)",
      billedLines:
        "Rev 0540 ALS Base Rate ($980.00), Rev 0545 8 Loaded Miles ($200.00)",
      auditStamp: "Verified against EMS Scene Run Sheet timestamp 17:18 EDT.",
    },
  },
  {
    id: "peachtree",
    provider: "Peachtree Orthopedics",
    codes: "CPT 99204 / 99214 / 20610",
    billedCents: 420000,
    verifiedCents: 420000,
    pendingCents: 0,
    citation: "CMS-1500 p. 14",
    status: "Verified itemized",
    excerptTitle: "Peachtree Orthopedics Itemized CMS-1500 · Page 14",
    excerptBody:
      "14 distinct service lines reconciled against orthopedic clinic notes (04/12 to 07/28). Supersedes previously rejected one-line Balance Summary #BS-401 dated 08/02.",
    supportingBill: {
      formType: "CMS-1500 (14 service lines)",
      serviceWindow: "04/12 to 07/28",
      billedLines:
        "99204 Eval ($485.00), 99214 x 4 Follow-ups ($1,460.00), 20610 Joint Injection & Bracing ($2,255.00)",
      auditStamp:
        "Supersedes Balance Summary #BS-401; every CPT line matched to signed office note.",
    },
  },
  {
    id: "atlanta-spine",
    provider: "Atlanta Spine Imaging",
    codes: "CPT 72148 Lumbar MRI",
    billedCents: 184000,
    verifiedCents: 184000,
    pendingCents: 0,
    citation: "MRI Report p. 6",
    status: "Verified itemized",
    excerptTitle:
      "Atlanta Spine Imaging Technical + Professional Component · Page 6",
    excerptBody:
      "L4-L5 disc protrusion documented by board-certified radiologist on 05/03. Ordered on 04/12 Peachtree Ortho evaluation with clean HCFA technical and read split.",
    supportingBill: {
      formType: "CMS-1500 Technical + Global Split (Page 6)",
      serviceWindow: "05/03",
      billedLines:
        "72148-TC Facility ($1,320.00), 72148-26 Radiologist Read ($520.00)",
      auditStamp:
        "Referral order matched to 04/12 Peachtree Ortho note; no duplicate imaging charge.",
    },
  },
  {
    id: "metro-pt",
    provider: "Metro Physical Therapy",
    codes: "CPT 97110 / 97140 (11 verified, 1 flagged)",
    billedCents: 264000,
    verifiedCents: 242000,
    pendingCents: 22000,
    citation: "CPT Ledger p. 9",
    status: "1 visit flagged ($220.00)",
    excerptTitle: "Metro Physical Therapy Bill-to-Visit Reconciliation · Page 9",
    excerptBody:
      "11 attended visits verified against signed SOAP notes ($2,420.00). Bill-to-visit audit isolated 07/19 ($220.00) missing clinical note pending attorney decision and excluded unbilled $75.00 no-show fee.",
    supportingBill: {
      formType: "Itemized CPT Visit Ledger (Page 9)",
      serviceWindow: "05/10 to 07/28",
      billedLines:
        "11 matched sessions ($2,420.00 verified), 07/19 CPT 97110 x 2 ($220.00 missing SOAP note)",
      auditStamp:
        "Exception logged in Explicit Gaps List; $75.00 missed-visit fee excluded.",
    },
  },
].map((row) => ({
  ...row,
  amount: fmtDollars(row.billedCents),
  verifiedAmount: fmtDollars(row.verifiedCents),
  pendingAmount: fmtDollars(row.pendingCents),
}));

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

const lineById = Object.fromEntries(
  MATTER_2048_LINE_ITEMS.map((item) => [item.id, item]),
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
  verifiedCents: number;
  pendingCents?: number;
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
    provider: "Grady EMS",
    shortLabel: "Grady EMS",
    exhibit: "Ex. A · p. 2",
    dayOffset: 0,
    lineId: "grady",
    verifiedCents: lineById.grady.verifiedCents,
    kind: "milestone" as const,
    internalOnly: false,
    event:
      "Scene response and acute ED transport following rear-end impact; vitals and cervical collar documented.",
    citation: "UB-04 p. 2 · Run Sheet p. 1",
    status: "Verified",
    excerptTitle: "Grady EMS Scene Run Sheet & UB-04 · Pages 1 to 2",
    excerptBody:
      "Scene arrival at 17:18 EDT matching date of loss (04/09). Documented acute neck stiffness (pain 8/10), cervical immobilization, and hospital transfer.",
  },
  {
    id: "chron-2",
    date: "04/12",
    provider: "Peachtree Orthopedics",
    shortLabel: "Peachtree Ortho",
    exhibit: "Ex. B · p. 14",
    dayOffset: 3,
    lineId: "peachtree",
    verifiedCents: lineById.peachtree.verifiedCents,
    kind: "milestone" as const,
    internalOnly: false,
    event:
      "Initial orthopedic evaluation ordering lumbar MRI; 14 CPT service lines verified after rejecting $4,200.00 balance summary.",
    citation: "CMS-1500 p. 14 · Ortho Note p. 4",
    status: "Verified itemized",
    excerptTitle:
      "Peachtree Orthopedics Clinic Note & CMS-1500 · Pages 4 & 14",
    excerptBody:
      "Straight-leg raise positive bilaterally; lumbar MRI ordered for 05/03. Superseded prior Balance Summary #BS-401 with complete 14-line itemized CMS-1500.",
  },
  {
    id: "chron-3",
    date: "05/03",
    provider: "Atlanta Spine Imaging",
    shortLabel: "Lumbar MRI",
    exhibit: "Ex. C · p. 6",
    dayOffset: 24,
    lineId: "atlanta-spine",
    verifiedCents: lineById["atlanta-spine"].verifiedCents,
    kind: "milestone" as const,
    internalOnly: false,
    event:
      "Lumbar spine MRI without contrast identifying L4-L5 disc protrusion with mild neural foraminal narrowing.",
    citation: "MRI Report p. 6",
    status: "Verified",
    excerptTitle: "Atlanta Spine Imaging Radiology Report · Page 6",
    excerptBody:
      "Board-certified radiologist impression dated 05/03 confirms focal L4-L5 posterior disc protrusion correlating with dermatomal complaints.",
  },
  {
    id: "chron-4",
    date: "05/10 to 07/28",
    provider: "Metro Physical Therapy",
    shortLabel: "Metro PT (11 visits)",
    exhibit: "Ex. D · pp. 20 to 28",
    dayOffset: 31,
    endDayOffset: 110,
    lineId: "metro-pt",
    verifiedCents: lineById["metro-pt"].verifiedCents,
    kind: "span" as const,
    internalOnly: false,
    event:
      "Eleven attended conservative PT visits ($2,420.00) reconciled across CPT 97110/97140 and signed daily SOAP notes.",
    citation: "CPT Ledger p. 9",
    status: "Verified itemized",
    excerptTitle: "Metro Physical Therapy Reconciled Visit Ledger · Page 9",
    excerptBody:
      "Eleven attended sessions cross-checked cleanly against therapist signatures ($2,420.00 verified); unbilled $75.00 missed-visit charge excluded.",
  },
  {
    id: "chron-5",
    date: "07/19",
    provider: "Metro Physical Therapy (Audit Flag)",
    shortLabel: "07/19 Missing Note",
    exhibit: "Gap 01 · p. 9",
    dayOffset: 101,
    lineId: "metro-pt",
    verifiedCents: 0,
    pendingCents: lineById["metro-pt"].pendingCents,
    kind: "flag" as const,
    internalOnly: true,
    event:
      "Bill-to-visit audit flagged $220.00 billed session (CPT 97110 x 2) lacking corresponding signed clinical note.",
    citation: "Audit Exception #BV-07 · CPT p. 9",
    status: "Flagged gap ($220.00)",
    excerptTitle: "Bill-to-Visit Audit Exception #BV-07 · Page 9",
    excerptBody:
      "Ledger bills $220.00 for 07/19 attendance, but no matching daily SOAP note exists in returned clinical packet. Held out of $9,640.00 verified figure pending attorney decision.",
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
    cumulativeVerifiedCents,
    cumulativeVerifiedFormatted: fmtDollars(cumulativeVerifiedCents),
  });
}

export const MATTER_2048_TOTALS = {
  billed: fmtDollars(totalBilledCents),
  verified: fmtDollars(totalVerifiedCents),
  pending: fmtDollars(totalPendingCents),
  reconciledHeadline: `${fmtDollars(totalBilledCents)} billed · ${fmtDollars(totalVerifiedCents)} verified · ${fmtDollars(totalPendingCents)} pending attorney decision`,
};

export const MATTER_2048_BINDER = {
  isSimulated: true,
  matterId: "#2048",
  caseType: "MVA Bodily Injury",
  clientLabel: "Sample Claimant D.R.",
  attorneyLead: "Kate Mercer, Attorney",
  paralegalLead: "Maya Torres, Paralegal",
  ownerLine: "Attorney: Kate Mercer · Paralegal: Maya Torres",
  totals: MATTER_2048_TOTALS,
  rejectedAmount: "$4,200.00 bare summary rejected",
  binderMeta: "4 providers audited · 28 source pages cited",
  draftLetter: {
    letterheadFirm: "Mercer & Thorne Injury Law",
    letterheadSub: "Atlanta, Georgia · Attorney-Ready Draft in Firm Format",
    reLine:
      "Re: Sample Claimant D.R. | Date of Loss: 04/09 | Sample Matter #2048",
    paragraphs: [
      {
        lead: "Liability & Acute Evaluation.",
        runs: [
          {
            type: "text" as const,
            value:
              "On April 9, insured driver struck Claimant D.R.'s vehicle at an intersection, prompting immediate EMS response and emergency transport (",
          },
          {
            type: "cite" as const,
            lineId: "grady",
            label: "$1,180.00 · UB-04 p. 2",
          },
          {
            type: "text" as const,
            value:
              "). Three days later, Peachtree Orthopedics documented acute cervicalgia and lumbar radiculopathy (",
          },
          {
            type: "cite" as const,
            lineId: "peachtree",
            label: "$4,200.00 · CMS-1500 p. 14",
          },
          {
            type: "text" as const,
            value: ") after Catena rejected a one-line balance statement.",
          },
        ],
      },
      {
        lead: "Objective Findings & Reconciled Care.",
        runs: [
          {
            type: "text" as const,
            value:
              "Per the April 12 orthopedic referral, lumbar MRI on May 3 confirmed a focal L4-L5 disc protrusion (",
          },
          {
            type: "cite" as const,
            lineId: "atlanta-spine",
            label: "$1,840.00 · MRI Report p. 6",
          },
          {
            type: "text" as const,
            value: "). Across twelve billed physical therapy attendances (",
          },
          {
            type: "cite" as const,
            lineId: "metro-pt",
            label: "$2,640.00 billed ($2,420.00 verified) · CPT p. 9",
          },
          {
            type: "text" as const,
            value:
              "), eleven sessions reconcile cleanly to daily SOAP notes while one July 19 visit ($220.00) is held in the Gaps List pending attorney instruction.",
          },
        ],
      },
    ],
    demandFigureBox: {
      label: "Demand figure",
      value: "Attorney sets demand figure, edits, and sends",
    },
  },
  chronology: CHRONOLOGY_ROWS,
  lineItems: MATTER_2048_LINE_ITEMS,
  exhibits: [
    {
      code: "Ex. A",
      title: "Grady EMS Scene Run Sheet & Itemized UB-04",
      pages: "pp. 1 to 3",
      status: "Complete ($1,180.00)",
    },
    {
      code: "Ex. B",
      title: "Peachtree Orthopedics Clinical Records & 14-Line CMS-1500",
      pages: "pp. 4 to 15",
      status: "Complete ($4,200.00)",
    },
    {
      code: "Ex. C",
      title: "Atlanta Spine Imaging Lumbar MRI Report & HCFA Bill",
      pages: "pp. 16 to 19",
      status: "Complete ($1,840.00)",
    },
    {
      code: "Ex. D",
      title: "Metro Physical Therapy Visit Ledger & Daily SOAP Notes",
      pages: "pp. 20 to 28",
      status: "1 visit flagged ($220.00)",
    },
  ],
  gaps: [
    {
      code: "Gap 01",
      title: "07/19 Metro PT billed visit ($220.00) missing signed clinical note",
      action:
        "Excluded from $9,640.00 verified subtotal; clinical note request open pending attorney choice to include or waive.",
    },
    {
      code: "Gap 02",
      title: "Health plan subrogation itemization confirmation",
      action:
        "Final lien ledger balance requested from carrier prior to settlement disbursement.",
    },
  ],
};

export const FOUNDING_GAP_INVENTORY = [
  {
    matterId: "Sample Matter #2048",
    owner: "Kate Mercer · Maya Torres",
    providersAudited: "4 providers audited",
    gapFound:
      "Peachtree balance summary #BS-401 rejected (secured CMS-1500); $220.00 Metro PT visit missing SOAP note.",
    day10Status: "Reconciled ($9,640.00 verified / $220.00 flagged)",
  },
  {
    matterId: "Sample Matter #1982",
    owner: "Kate Mercer · Maya Torres",
    providersAudited: "5 providers audited",
    gapFound:
      "Northside ED clinical records returned without UB-04 facility bill; 3 silent portal denials on pain specialist.",
    day10Status: "Billing & HIPAA corrections dispatched",
  },
  {
    matterId: "Sample Matter #2012",
    owner: "Kate Mercer · Maya Torres",
    providersAudited: "3 providers audited",
    gapFound:
      "$2,583.64 verified through July 31; 4 August Aldervale PT attendances surfaced for attorney cutoff call.",
    day10Status: "Awaiting attorney cutoff election",
  },
  {
    matterId: "Sample Matter #1894",
    owner: "Maya Torres, Paralegal",
    providersAudited: "4 providers audited",
    gapFound:
      "Cinderbrook demanded $380.00 full-chart fee; accident-date forward subset identified at $65.00.",
    day10Status: "Fee dispute escalated in Morning Glance",
  },
  {
    matterId: "Sample Matter #2104",
    owner: "Kate Mercer · Maya Torres",
    providersAudited: "5 providers audited",
    gapFound:
      "Mid-case paralegal turnover left ChiroCare 18-day gap and UM policy packet fragmented across email threads.",
    day10Status: "Continuity check-in active; records unified",
  },
];

export const MATTER_2048_LIFECYCLE = [
  {
    id: "intake",
    stepNumber: "01",
    title: "Intake & Claim Opening",
    laneLabel: "Optional upstream add-on",
    laneTone: "neutral" as const,
    description:
      "Crash report retrieval, coverage verification, draft limitation deadlines, firm accept or decline screening, letters of representation, and claim-opening packets.",
    cardHeadline: "Verified claim setup staged for attorney review",
    fromNode: {
      meta: "04/09 · 5:18 PM",
      title: "Grady EMS & crash intake logged",
      detail: "Police report and scene transport documented on date of loss.",
    },
    toNode: {
      meta: "04/10 · 9:10 AM",
      title: "Coverage verified · LOR & claim packet staged",
      detail: "Routed to Kate Mercer for case acceptance and insurer notice.",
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
      "Generic firm-branded SMS links open encrypted dynamic forms to track attendance and flag treatment gaps. Free-text replies pause automation immediately for Maya Torres.",
    cardHeadline: "Active care tracked without calling your client",
    fromNode: {
      meta: "05/10 to 07/28",
      title: "11 Metro PT visits confirmed via encrypted form",
      detail: "Attendance dates synced cleanly into Sample Matter #2048.",
    },
    toNode: {
      meta: "Free-text reply",
      title: "Automation paused; routed straight to Maya Torres",
      detail:
        "Surgery question escalated immediately for a personal call from your staff.",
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
      "Automated provider follow-ups verify returned folders, reject bare balance summaries, reconcile CMS-1500 and UB-04 codes against visits, and catch unbilled gaps.",
    cardHeadline: "Bare balance summaries rejected before counting a dollar",
    fromNode: {
      meta: "08/02 · Audit Rejection",
      title: "Peachtree $4,200.00 summary #BS-401 rejected",
      detail: "Marked complete in provider portal with no CPT itemization.",
    },
    toNode: {
      meta: "08/14 · Reconciled",
      title: "14-line CMS-1500 verified p. 14 · 07/19 gap flagged",
      detail:
        "Secured CPT 99204/99214/20610 ledger and flagged $220.00 missing PT note.",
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
      "Complete draft demand letter in your firm's format with page-cited chronology, reconciled specials, indexed exhibits, and explicit gaps list (or clean reconciled packet for your own drafting tool).",
    cardHeadline: "Draft demand arrives with every page verified",
    fromNode: {
      meta: "Demand Staged · #2048",
      title: "Mercer & Thorne draft letter + 28 source pages cited",
      detail: "Formatted for Kate Mercer review with explicit Ex. A to D index.",
    },
    toNode: {
      meta: "Reconciled Totals",
      title: MATTER_2048_TOTALS.reconciledHeadline,
      detail:
        "Demand figure field held exclusively for licensed attorney setting.",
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
      "Where Catena deliberately stops. Your attorney sets the demand figure, makes final edits, sends the demand, negotiates with carriers, and resolves liens and settlement.",
    cardHeadline: "Advocacy and settlement stay with your firm",
    fromNode: {
      meta: "Handover Accepted",
      title: "Accepted by Kate Mercer, Attorney",
      detail:
        "Gap 01 ($220.00 note) and Gap 02 (subrogation) reviewed prior to send.",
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
    tabLabel: "30+ Day Stall Rule",
    matterId: "Sample Matter #2048",
    caseType: "MVA Bodily Injury",
    matterOwner: "Kate Mercer · Maya Torres",
    readinessState: MATTER_2048_TOTALS.reconciledHeadline,
    summary:
      "Entered with Peachtree Orthopedics flagged complete on a bare balance summary and Metro Physical Therapy missing one daily SOAP note for July 19.",
    checks: [
      {
        provider: "Peachtree Orthopedics",
        initial: "Balance Summary #BS-401 ($4,200.00)",
        action:
          "Rejected; pursued 14-line CMS-1500 (CPT 99204/99214/20610)",
        result: "Verified ($4,200.00 · CMS-1500 p. 14)",
      },
      {
        provider: "Atlanta Spine Imaging",
        initial: "05/03 Lumbar MRI ordered on 04/12",
        action:
          "Reconciled facility and radiologist read against ortho order",
        result: "Verified ($1,840.00 · MRI Report p. 6)",
      },
      {
        provider: "Metro Physical Therapy",
        initial: "$2,640.00 billed across 12 PT dates",
        action:
          "11 sessions verified ($2,420.00); 07/19 billed visit ($220.00) missing SOAP note",
        result: "$2,420.00 verified · $220.00 flagged gap",
      },
    ],
  },
  {
    id: "defined",
    tabLabel: "Defined Set (5-Matter Batch)",
    matterId: "Sample Matter #1982",
    caseType: "Commercial Rear-End",
    matterOwner: "Kate Mercer · Maya Torres",
    readinessState: "Verified Baseline -> Demand Ready",
    summary:
      "Submitted as part of a five-matter founding overflow set where the previous retrieval vendor closed requests prematurely.",
    checks: [
      {
        provider: "Northside Hospital ED",
        initial: "Clinical records only (no UB-04)",
        action: "Isolated billing department gap on Day 8 Inventory",
        result: "Verified ($6,410.00 · UB-04 pp. 1 to 3)",
      },
      {
        provider: "Premier Pain Specialists",
        initial: "3 silent denials on portal",
        action:
          "Resolved HIPAA authorization deficiency with firm paralegal",
        result: "Verified ($3,190.00 · CMS-1500 p. 8)",
      },
      {
        provider: "Metro Rehab",
        initial: "Duplicate bill line detected",
        action: "Flagged $480.00 duplicate modality before adjuster review",
        result: "Cleaned ($2,120.00 · CPT Ledger p. 4)",
      },
    ],
  },
  {
    id: "caseload",
    tabLabel: "Standing Caseload",
    matterId: "Sample Matter #2104",
    caseType: "Uninsured Motorist ($100k UM)",
    matterOwner: "Kate Mercer · Maya Torres",
    readinessState: "Continuity Preserved -> Staged",
    summary:
      "Survived a mid-case paralegal departure with continuous provider history and active follow-ups.",
    checks: [
      {
        provider: "Piedmont Urgent Care",
        initial: "Intake discharge summary only",
        action: "Reconciled initial causation visit and imaging order",
        result: "Verified ($895.00 · Clinic Note p. 2)",
      },
      {
        provider: "ChiroCare Partners",
        initial: "18-day gap after client missed appointments",
        action:
          "Encrypted structured form logged return to care without Catena calling client",
        result: "Continuity documented by firm staff",
      },
      {
        provider: "UM Policy Limits Package",
        initial: "Fragmented across 3 email threads",
        action: "Unified page-cited specials package pushed to firm CMS",
        result: "Handed over cleanly to new firm paralegal",
      },
    ],
  },
];
