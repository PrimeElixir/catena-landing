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
  dateLabel: "Monday, October 5, 7:02 AM",
  syncLabel: "Simulated firm workflow · portable status and packet handoff",
  footerHealth: "All 200 simulated matters current",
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
            "Dispatched updated narrow request to Cinderbrook; saved $315.00 in pass-through copy cost and logged decision in the operating record.",
        },
        {
          id: "elena-opt-b",
          label: "Approve full chart ($380.00)",
          outcome:
            "Approved full-chart invoice for pass-through billing and logged authorization in the operating record.",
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
        "Verified CPT ledger covers 14 visits through July 31 ($2,583.64). Provider portal indicates 4 additional August attendances with lumbar exacerbation note pending signature.",
      options: [
        {
          id: "drew-opt-a",
          label: "Hold demand and chase 4 August visits",
          outcome:
            "Paused demand staging; issued targeted supplemental request for August PT notes and updated timeline in the operating record.",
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
    codes: "Rev 0540 / 0545 (ALS Emergency)",
    rawCents: 118000,
    adminExclCents: 0,
    billedCents: 118000,
    verifiedCents: 118000,
    pendingCents: 0,
    citation: "Ex. A-R1 & Ex. A-B1",
    status: "Verified itemized",
    excerptTitle: "Redwood Valley EMS Scene Run Sheet (Ex. A-R1) & Bill (Ex. A-B1)",
    excerptBody:
      "Scene response run sheet (Ex. A-R1) matched to April 9 rear-end collision at an intersection (17:18 EDT). Revenue codes 0540 and 0545 verified on itemized EMS transport bill (Ex. A-B1) against Lindenwood Regional ED arrival timestamp (17:42 EDT).",
    supportingBill: {
      formType: "Scene Run Sheet (Ex. A-R1) & Itemized EMS Transport Bill (Ex. A-B1)",
      serviceWindow: "04/09 (17:18 EDT Scene -> 17:42 EDT ED)",
      billedLines:
        "Rev 0540 ALS Base Rate ($980.00), Rev 0545 8 Loaded Miles ($200.00)",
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
          description: "Therapeutic Exercise (Audit Flag #BV-07)",
          billed: "$220.00",
          noteStatus: "NONE · Aug 5 request -> Aug 10 hold -> Aug 20 policy close",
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
        "Aug 8 Morning Glance -> Aug 10 Kate Mercer directed interim $9,640 draft, continued ED retrieval, and release hold.",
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
      "Rear-end collision at an intersection (17:18 EDT); cervical collar applied for acute cervicalgia (8/10); ALS transport arriving Lindenwood Regional ED at 17:42 EDT.",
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
      "Billed $220.00 (CPT 97110 x 2) lacking signed daily SOAP note. Supplemental note request opened 08/05; held out on August 10 interim draft; closed under Firm Policy Card 08/20 after 3 follow-ups.",
    citation: "Audit Exception #BV-07 · Ex. D-B1",
    status: "Held Out (-$220.00)",
    excerptTitle: "Bill-to-Visit Audit Exception #BV-07 · Ex. D-B1",
    excerptBody:
      "On August 10, Catena's August 5 supplemental SOAP request is active and the $220.00 charge sits outside verified specials ($9,205.00 unchanged). After 3 follow-ups ended August 19, Catena closed the $220.00 exception under the Firm Policy Card on August 20 (routed with $75 admin to Maya Torres; does not establish client debt; verified totals unchanged).",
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
  reconciledHeadline: `${fmtDollars(totalRawCents)} raw -> ${fmtDollars(totalBilledCents)} clinical -> ${fmtDollars(totalVerifiedCents)} verified (Lindenwood ED pending)`,
};

export const MATTER_2048_AUGUST_28_BRIDGE = {
  headline: "August 28 update: Lindenwood Regional ED verified ($9,640 to $13,060)",
  bridgeCopy:
    "August 28 update. Catena obtained and verified Lindenwood Regional Medical Center's April 9 emergency department chart and $3,420 facility bill on August 27 (Exhibit E). Verified medical specials rose from $9,640 to $13,060. The revised draft is ready for the attorney to value and approve.",
  finalMathSummary:
    "$13,355.00 raw statements less $75.00 administrative no-show fee = $13,280.00 clinical billed, less $220.00 unsupported July 19 PT visit (closed August 20 under Firm Policy Card after 08/05 to 08/19 follow-ups) = $13,060.00 verified.",
  retrievalMilestone:
    "Following August 25 HIM Director escalation, Lindenwood Regional ED chart (Ex. E-R1–R5) and UB-04 facility bill (Ex. E-B1: $3,420.00 across Rev 0450/99284, Rev 0350/72125, and Rev 0250) cleared audit on August 27 as distinct from Redwood Valley EMS.",
  packetDisclosure:
    "The private deliverable is a ten-page simulated review packet including selected simulated source excerpts (Ex. B-REJ, Ex. B-B1, Ex. B-N8–N9, Ex. E-B1, and Ex. D-B1 with the Ex. D-S1–S11 note inventory), not a standalone full medical-records binder. A document arriving or a review date passing does not authorize release. The firm sets valuation, completes statutory terms, edits, and authorizes sending.",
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
        "Aug 5 supplemental request active on Aug 10 interim ($220.00 held out of $9,640.00 verified). Later update: 3 follow-ups exhausted Aug 19; closed under Firm Policy Card Aug 20 and routed with the $75.00 no-show fee ($295.00 combined) to Maya Torres for disbursement review (an excluded charge does not establish a debt owed by the client; counsel override optional).",
    },
    {
      code: "Gap 02",
      title:
        "Lindenwood Regional Medical Center ED chart & facility UB-04 (April 9, 17:42 EDT)",
      action:
        "Outstanding on August 10 interim ($0.00 contributed); Kate Mercer directed interim draft, continued ED retrieval, and release hold. Later update (Aug 28 PDF): Resolved Aug 27 via Aug 25 HIM Director escalation (+$3,420.00 Ex. E-B1 -> $13,060.00 final verified).",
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
    providersAudited: "5 providers (4 verified · 1 ED active)",
    gapFound:
      "Alder Creek balance summary #BS-401 replaced by 14-line extract (Ex. B-B1); Lindenwood ED retrieval escalated; $75 admin stripped; $220 07/19 Briarwood PT missing SOAP note.",
    day10Status: "Interim $9,640.00 verified · $220.00 held out",
  },
  {
    matterId: "Sample Matter #1982",
    owner: "Kate Mercer · Maya Torres",
    providersAudited: "5 providers audited",
    gapFound:
      "Cedar Ridge Hospital ED clinical records returned without UB-04 facility bill; 3 silent portal denials at Summit Interventional Pain Clinic.",
    day10Status: "Billing & HIPAA corrections dispatched",
  },
  {
    matterId: "Sample Matter #2012",
    owner: "Kate Mercer · Maya Torres",
    providersAudited: "3 providers audited",
    gapFound:
      "$2,583.64 verified through July 31; 4 August Aldervale PT attendances surfaced for attorney cutoff decision.",
    day10Status: "Awaiting attorney cutoff election",
  },
  {
    matterId: "Sample Matter #1894",
    owner: "Maya Torres, Paralegal",
    providersAudited: "4 providers audited",
    gapFound:
      "Cinderbrook Neurology demanded $380.00 full-chart fee; accident-date forward subset identified at $65.00.",
    day10Status: "Fee decision escalated in Morning Glance",
  },
  {
    matterId: "Sample Matter #2104",
    owner: "Kate Mercer · Maya Torres",
    providersAudited: "5 providers audited",
    gapFound:
      "Mid-case paralegal turnover left Pinehurst Chiropractic 18-day gap and UM policy packet split across threads.",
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
      meta: "04/09 · 17:18 EDT",
      title: "Redwood Valley EMS & collision intake logged",
      detail:
        "Intersection rear-end collision and Lindenwood Regional ED transport (17:42 EDT) logged on date of loss.",
    },
    toNode: {
      meta: "04/10 · 09:10 EDT",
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
      "Firm-configured zero-PHI SMS/email check-ins open encrypted dynamic forms to track attendance. Free-text replies go to firm staff; at the missed-response threshold, Catena prepares a call brief and your firm makes the call.",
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
    tabLabel: "30+ Day Stall Rule (#2048)",
    matterId: "Sample Matter #2048",
    caseType: "MVA Bodily Injury (Aug 10 Interim)",
    matterOwner: "Kate Mercer · Maya Torres",
    readinessState:
      "$9,935 raw -> $9,860 clinical -> $9,640 verified ($220 held out · ED pending)",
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
          "Stripped $75 admin ($2,640 clinical); 11 SOAP visits verified; 07/19 #BV-07 ($220) opened 08/05 and held out Aug 10 (closed 08/20 per policy)",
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
    tabLabel: "Defined Set (5-Matter Batch)",
    matterId: "Sample Matter #1982",
    caseType: "Commercial Rear-End",
    matterOwner: "Kate Mercer · Maya Torres",
    readinessState: "Verified Baseline -> Demand Ready",
    summary:
      "Companion simulated file submitted in a five-matter founding overflow batch where the prior retrieval vendor closed requests on partial clinical returns.",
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
    tabLabel: "Standing Caseload",
    matterId: "Sample Matter #2104",
    caseType: "Uninsured Motorist ($100k UM)",
    matterOwner: "Kate Mercer · Maya Torres",
    readinessState: "Continuity Preserved -> Staged",
    summary:
      "Companion simulated file that survived mid-case paralegal turnover with an unbroken operating record and active provider follow-ups.",
    checks: [
      {
        provider: "Oakridge Urgent Care",
        initial: "Intake discharge summary only",
        action: "Reconciled initial causation visit and imaging order",
        result: "Verified ($895.00 · Clinic Note p. 2)",
      },
      {
        provider: "Pinehurst Chiropractic & Spine",
        initial: "18-day gap after missed appointments",
        action:
          "Encrypted structured check-in logged return to care without Catena calling client",
        result: "Continuity documented by firm staff",
      },
      {
        provider: "UM Policy Limits Package",
        initial: "Fragmented across 3 email threads",
        action:
          "Unified page-cited specials package staged in firm handover format",
        result: "Handed over cleanly to new firm paralegal",
      },
    ],
  },
];
